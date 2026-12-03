import type { Dirent } from "node:fs";
import { join, resolve } from "node:path";

import { categoryListSchema, identifierSchema } from "@oddstate/schema";
import type { CaseMetadata, Category } from "@oddstate/schema";

import {
  parseJson,
  readDirectory,
  readRequiredText,
  reportSchemaIssues,
  requireDirectory,
} from "./corpus-files.mts";
import type { CorpusIssue } from "./corpus-files.mts";
import { readCase } from "./read-case.mts";
import type { CaseCandidate } from "./read-case.mts";

export interface VerifiableCase extends CaseCandidate {
  markdown: string;
  testSource: string;
  scenarioHash: string;
}

export interface CorpusCase extends VerifiableCase {
  metadata: CaseMetadata;
}

export interface Corpus {
  categories: Category[];
  cases: CorpusCase[];
}

export class CorpusValidationError extends Error {
  constructor(issues: CorpusIssue[]) {
    const details = issues.map(({ file, message }) => `- ${file}: ${message}`);
    super(["Corpus validation failed", ...details].join("\n"));
    this.name = "CorpusValidationError";
  }
}

export function loadCorpus(root: string): Corpus {
  const { categories, cases } = readCorpus(root);

  if (
    !cases.every(
      (edgeCase): edgeCase is CorpusCase =>
        edgeCase.metadata.verification.evidence !== undefined,
    )
  ) {
    throw new Error(
      "Complete corpus validation returned a case without evidence",
    );
  }

  return { categories, cases };
}

export function loadCaseToVerify(root: string, id: string): VerifiableCase {
  const { cases } = readCorpus(root, id);
  const selected = cases.find(({ metadata }) => metadata.id === id);

  if (!selected) {
    throw new Error(`Unknown case ${JSON.stringify(id)}`);
  }

  return selected;
}

function readCorpus(root: string, draftCaseId?: string) {
  const directory = resolve(root);
  const issues: CorpusIssue[] = [];
  const entries = readDirectory(directory, issues);

  if (!entries) {
    throw new CorpusValidationError(issues);
  }

  const categories = readCategories(
    join(directory, "categories.json"),
    entries.get("categories.json"),
    issues,
  );
  const categoryIds = categories && new Set(categories.map(({ id }) => id));

  const cases = readCases(
    join(directory, "cases"),
    entries.get("cases"),
    categoryIds,
    issues,
    draftCaseId,
  );
  validateRelationships(cases, categoryIds, issues);

  if (
    issues.length > 0 ||
    !categories ||
    !cases.every(
      (edgeCase): edgeCase is VerifiableCase =>
        edgeCase.markdown !== undefined &&
        edgeCase.testSource !== undefined &&
        edgeCase.scenarioHash !== undefined,
    )
  ) {
    throw new CorpusValidationError(issues);
  }

  // Listing and search tie-breaks use global case ID order across categories.
  cases.sort((first, second) => {
    if (first.metadata.id < second.metadata.id) {
      return -1;
    }

    if (first.metadata.id > second.metadata.id) {
      return 1;
    }

    return 0;
  });

  return { categories, cases };
}

function readCategories(
  file: string,
  entry: Dirent | undefined,
  issues: CorpusIssue[],
) {
  const text = readRequiredText(file, entry, issues);

  if (text === undefined) {
    return undefined;
  }

  const json = parseJson(file, text, issues);

  if (json === undefined) {
    return undefined;
  }

  const parsed = categoryListSchema.safeParse(json);

  if (!parsed.success) {
    reportSchemaIssues(file, parsed.error.issues, issues);
    return undefined;
  }

  const categoryIds = new Set<string>();

  for (const [index, category] of parsed.data.entries()) {
    if (categoryIds.has(category.id)) {
      issues.push({
        file,
        message: `${index}.id: Duplicate category ID "${category.id}"`,
      });
    }

    categoryIds.add(category.id);
  }

  return parsed.data;
}

function readCases(
  directory: string,
  entry: Dirent | undefined,
  categoryIds: ReadonlySet<string> | undefined,
  issues: CorpusIssue[],
  draftCaseId: string | undefined,
) {
  const entries = requireDirectory(directory, entry, issues);

  if (!entries) {
    return [];
  }

  const issueCountBeforeReading = issues.length;
  const cases: CaseCandidate[] = [];

  for (const [categoryId, entry] of entries) {
    const categoryDirectory = join(directory, categoryId);

    if (!entry.isDirectory()) {
      issues.push({
        file: categoryDirectory,
        message: "Expected a category directory",
      });
      continue;
    }

    if (!identifierSchema.safeParse(categoryId).success) {
      issues.push({
        file: categoryDirectory,
        message: "Expected a lowercase kebab-case category directory",
      });
      continue;
    }

    if (categoryIds && !categoryIds.has(categoryId)) {
      issues.push({
        file: categoryDirectory,
        message: `Unknown category directory "${categoryId}". Use an ID from categories.json.`,
      });
      continue;
    }

    const categoryCases = readCategoryCases(
      categoryDirectory,
      categoryId,
      issues,
      draftCaseId,
    );

    for (const edgeCase of categoryCases) {
      cases.push(edgeCase);
    }
  }

  if (cases.length === 0 && issues.length === issueCountBeforeReading) {
    issues.push({
      file: directory,
      message: "Expected at least one case directory inside a category",
    });
  }

  return cases;
}

function readCategoryCases(
  directory: string,
  categoryId: string,
  issues: CorpusIssue[],
  draftCaseId: string | undefined,
) {
  const entries = readDirectory(directory, issues);

  if (!entries) {
    return [];
  }

  const cases: CaseCandidate[] = [];

  for (const [name, entry] of entries) {
    const caseDirectory = join(directory, name);

    if (!entry.isDirectory()) {
      issues.push({
        file: caseDirectory,
        message: "Expected a case directory",
      });
      continue;
    }

    if (!identifierSchema.safeParse(name).success) {
      issues.push({
        file: caseDirectory,
        message: "Expected a lowercase kebab-case case directory",
      });
      continue;
    }

    const edgeCase = readCase(caseDirectory, issues, {
      allowMissingEvidence: name === draftCaseId,
      requireCurrentEvidence: draftCaseId === undefined,
    });

    if (!edgeCase) {
      continue;
    }

    if (edgeCase.metadata.id !== name) {
      issues.push({
        file: edgeCase.metadataFile,
        message: `id: Must match directory name "${name}"`,
      });
    }

    if (edgeCase.metadata.category !== categoryId) {
      issues.push({
        file: edgeCase.metadataFile,
        message: `category: Must match category directory "${categoryId}"`,
      });
    }

    cases.push(edgeCase);
  }

  return cases;
}

function validateRelationships(
  cases: CaseCandidate[],
  categoryIds: ReadonlySet<string> | undefined,
  issues: CorpusIssue[],
) {
  const filesByCaseId = new Map<string, string>();

  for (const { metadata, metadataFile } of cases) {
    const previousFile = filesByCaseId.get(metadata.id);

    if (previousFile) {
      issues.push({
        file: metadataFile,
        message: `id: Duplicate case ID "${metadata.id}" also declared in ${previousFile}`,
      });
    } else {
      filesByCaseId.set(metadata.id, metadataFile);
    }

    if (categoryIds && !categoryIds.has(metadata.category)) {
      issues.push({
        file: metadataFile,
        message: `category: Unknown category "${metadata.category}"`,
      });
    }
  }

  for (const { metadata, metadataFile } of cases) {
    const seenRelatedIds = new Set<string>();

    for (const [index, relatedId] of (metadata.relatedCases ?? []).entries()) {
      const field = `relatedCases.${index}`;

      if (seenRelatedIds.has(relatedId)) {
        issues.push({
          file: metadataFile,
          message: `${field}: Duplicate related case "${relatedId}"`,
        });
        continue;
      }

      seenRelatedIds.add(relatedId);

      if (relatedId === metadata.id) {
        issues.push({
          file: metadataFile,
          message: `${field}: A case cannot reference itself`,
        });
      } else if (!filesByCaseId.has(relatedId)) {
        issues.push({
          file: metadataFile,
          message: `${field}: Unknown case "${relatedId}"`,
        });
      }
    }
  }
}

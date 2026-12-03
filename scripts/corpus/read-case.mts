import { join } from "node:path";

import { caseMetadataSchema, verificationSchema } from "@oddstate/schema";

import {
  parseJson,
  readDirectory,
  readRequiredText,
  reportSchemaIssues,
} from "./corpus-files.mts";
import type { CorpusIssue } from "./corpus-files.mts";
import { readFixtures } from "./read-fixtures.mts";
import { hashScenario } from "./scenario-hash.mts";

const metadataFilename = "case.json";
const verificationFilename = "verify.test.mts";
const draftCaseMetadataSchema = caseMetadataSchema.extend({
  verification: verificationSchema.partial({ evidence: true }),
});

type CandidateMetadata = ReturnType<typeof draftCaseMetadataSchema.parse>;

// Keep parsed metadata for relationship diagnostics even if a case file failed to load.
export interface CaseCandidate {
  metadata: CandidateMetadata;
  metadataFile: string;
  markdown: string | undefined;
  testFile: string;
  testSource: string | undefined;
  scenarioHash: string | undefined;
  fixtureContents: ReadonlyMap<string, string | Buffer>;
}

export function readCase(
  directory: string,
  issues: CorpusIssue[],
  {
    allowMissingEvidence,
    requireCurrentEvidence,
  }: {
    allowMissingEvidence: boolean;
    requireCurrentEvidence: boolean;
  },
): CaseCandidate | undefined {
  const entries = readDirectory(directory, issues);

  if (!entries) {
    return undefined;
  }

  const markdown = readRequiredText(
    join(directory, "README.md"),
    entries.get("README.md"),
    issues,
  );

  const testFile = join(directory, verificationFilename);
  const testSource = readRequiredText(
    testFile,
    entries.get(verificationFilename),
    issues,
  );

  const metadataFile = join(directory, metadataFilename);
  const metadataText = readRequiredText(
    metadataFile,
    entries.get(metadataFilename),
    issues,
  );

  if (metadataText === undefined) {
    return undefined;
  }

  const json = parseJson(metadataFile, metadataText, issues);

  if (json === undefined) {
    return undefined;
  }

  const schema = allowMissingEvidence
    ? draftCaseMetadataSchema
    : caseMetadataSchema;
  const parsed = schema.safeParse(json);

  if (!parsed.success) {
    reportSchemaIssues(metadataFile, parsed.error.issues, issues);
    return undefined;
  }

  const metadata = parsed.data;
  validateVerification(metadata, metadataFile, issues);

  const fixtureContents = readFixtures(
    join(directory, "fixtures"),
    entries.get("fixtures"),
    metadata.fixtures,
    metadataFile,
    issues,
  );

  const scenarioHash =
    testSource !== undefined &&
    metadata.fixtures.every(({ id }) => fixtureContents.has(id))
      ? hashScenario(metadata, testSource, fixtureContents)
      : undefined;

  if (
    requireCurrentEvidence &&
    scenarioHash !== undefined &&
    metadata.verification.evidence?.scenarioHash !== scenarioHash
  ) {
    issues.push({
      file: metadataFile,
      message: `verification.evidence.scenarioHash: Scenario changed. Rerun verification for ${metadata.id} and record the new evidence.`,
    });
  }

  return {
    metadata,
    metadataFile,
    markdown,
    testFile,
    testSource,
    scenarioHash,
    fixtureContents,
  };
}

function validateVerification(
  metadata: CandidateMetadata,
  file: string,
  issues: CorpusIssue[],
) {
  const { compatibility, verification } = metadata;
  const { timeZone, evidence } = verification;

  if (evidence) {
    const observedMajor = Number(evidence.nodeVersion.split(".")[0]);

    if (observedMajor < compatibility.minimumMajor) {
      issues.push({
        file,
        message: `verification.evidence.nodeVersion: Must be at least Node ${compatibility.minimumMajor}`,
      });
    }
  }

  if (!timeZone) {
    return;
  }

  try {
    new Intl.DateTimeFormat("en", { timeZone });
  } catch {
    issues.push({
      file,
      message: `verification.timeZone: Unrecognised time zone "${timeZone}"`,
    });
  }

  if (evidence && !evidence.tzdataVersion) {
    issues.push({
      file,
      message:
        "verification.evidence.tzdataVersion: Required for a time-zone-specific test",
    });
  }
}

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TestContext } from "node:test";

import { caseMetadataSchema } from "@oddstate/schema";
import type { CaseMetadata, Category } from "@oddstate/schema";

import { hashScenario } from "../scripts/corpus/scenario-hash.mts";

export const exampleCategory: Category = {
  id: "example-category",
  title: "Example category",
  description: "A category for loader tests.",
};

export function exampleMetadata(id: string): CaseMetadata {
  return {
    id,
    title: "Example case",
    summary: "Metadata for validator tests.",
    category: exampleCategory.id,
    references: [
      {
        title: "Example specification",
        url: "https://example.com/spec",
        kind: "specification",
      },
    ],
    compatibility: { runtime: "node", minimumMajor: 24 },
    fixtures: [
      {
        id: "input",
        file: "input.json",
        format: "json",
        role: "input",
        description: "A JSON input.",
      },
    ],
    verification: {
      evidence: {
        date: "2024-02-29",
        nodeVersion: "24.1.0",
        platform: "linux",
        architecture: "x64",
        scenarioHash: "0".repeat(64),
      },
    },
  };
}

export function writeJson(file: string, value: unknown) {
  writeFileSync(file, JSON.stringify(value));
}

export function createTestCorpus(context: TestContext) {
  const root = mkdtempSync(join(tmpdir(), "oddstate-corpus-"));
  context.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "cases"));
  writeJson(join(root, "categories.json"), [exampleCategory]);
  return root;
}

export function writeTestCase(
  root: string,
  directoryName: string,
  metadata = exampleMetadata(directoryName),
  categoryId = exampleCategory.id,
) {
  const directory = join(root, "cases", categoryId, directoryName);
  mkdirSync(join(directory, "fixtures"), { recursive: true });
  writeFileSync(
    join(directory, "README.md"),
    "# Example case\n\nExample explanation.\n",
  );
  writeFileSync(
    join(directory, "verify.test.mts"),
    'throw new Error("The loader must never execute tests");\n',
  );
  writeJson(join(directory, "fixtures", "input.json"), { example: true });
  if (
    metadata.fixtures.every(({ file }) =>
      existsSync(join(directory, "fixtures", file)),
    )
  ) {
    recordTestScenario(directory, metadata);
  } else {
    writeJson(join(directory, "case.json"), metadata);
  }
  return directory;
}

export function recordTestScenario(
  directory: string,
  metadata = caseMetadataSchema.parse(
    JSON.parse(readFileSync(join(directory, "case.json"), "utf8")),
  ),
): void {
  const testSource = readFileSync(join(directory, "verify.test.mts"), "utf8");
  const contents = new Map(
    metadata.fixtures.map(({ id, file }) => [
      id,
      readFileSync(join(directory, "fixtures", file)),
    ]),
  );
  metadata.verification.evidence.scenarioHash = hashScenario(
    metadata,
    testSource,
    contents,
  );
  writeJson(join(directory, "case.json"), metadata);
}

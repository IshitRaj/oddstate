import type { Dirent } from "node:fs";
import { extname, join } from "node:path";

import type { Fixture } from "@oddstate/schema";

import {
  decodeText,
  parseJson,
  readFile,
  requireDirectory,
} from "./corpus-files.mts";
import type { CorpusIssue } from "./corpus-files.mts";

const fixtureExtensions: Record<Fixture["format"], string> = {
  json: ".json",
  text: ".txt",
  binary: ".bin",
};

export function readFixtures(
  directory: string,
  fixturesEntry: Dirent | undefined,
  fixtures: Fixture[],
  metadataFile: string,
  issues: CorpusIssue[],
) {
  const entries = requireDirectory(directory, fixturesEntry, issues);
  const contents = new Map<string, string | Buffer>();
  const ids = new Set<string>();
  const filenames = new Set<string>();

  if (!fixtures.some((fixture) => fixture.role === "input")) {
    issues.push({
      file: metadataFile,
      message: "fixtures: Declare at least one input fixture",
    });
  }

  for (const [index, fixture] of fixtures.entries()) {
    if (ids.has(fixture.id)) {
      issues.push({
        file: metadataFile,
        message: `fixtures.${index}.id: Duplicate fixture ID "${fixture.id}"`,
      });
    }

    ids.add(fixture.id);

    if (filenames.has(fixture.file)) {
      issues.push({
        file: metadataFile,
        message: `fixtures.${index}.file: Duplicate fixture filename "${fixture.file}"`,
      });
    }

    filenames.add(fixture.file);

    const extension = fixtureExtensions[fixture.format];
    const hasExpectedExtension = extname(fixture.file) === extension;

    if (!hasExpectedExtension) {
      issues.push({
        file: metadataFile,
        message: `fixtures.${index}.file: ${fixture.format} fixtures must end in ${extension}`,
      });
    }

    if (!entries) {
      continue;
    }

    const path = join(directory, fixture.file);
    const bytes = readFile(path, entries.get(fixture.file), issues);

    if (!bytes || !hasExpectedExtension) {
      continue;
    }

    if (fixture.format === "binary") {
      contents.set(fixture.id, bytes);
      continue;
    }

    const text = decodeText(path, bytes, issues);

    if (text === undefined) {
      continue;
    }

    if (
      fixture.format === "json" &&
      parseJson(path, text, issues) === undefined
    ) {
      continue;
    }

    // Store the original text after validation so exports retain spacing and number literals.
    contents.set(fixture.id, text);
  }

  if (!entries) {
    return contents;
  }

  for (const name of entries.keys()) {
    if (!filenames.has(name)) {
      issues.push({
        file: join(directory, name),
        message: "Fixture is missing from case.json",
      });
    }
  }

  return contents;
}

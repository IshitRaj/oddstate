import { readdirSync, readFileSync } from "node:fs";
import type { Dirent } from "node:fs";

export interface CorpusIssue {
  file: string;
  message: string;
}

export function readDirectory(directory: string, issues: CorpusIssue[]) {
  let entries: Dirent[];

  try {
    entries = readdirSync(directory, { withFileTypes: true });
  } catch (error) {
    issues.push({
      file: directory,
      message: `Cannot list directory. ${error}`,
    });
    return undefined;
  }

  entries.sort((left, right) => {
    if (left.name < right.name) {
      return -1;
    }
    if (left.name > right.name) {
      return 1;
    }
    return 0;
  });

  const byName = new Map<string, Dirent>();

  for (const entry of entries) {
    if (entry.name !== ".DS_Store") {
      byName.set(entry.name, entry);
    }
  }

  return byName;
}

export function requireDirectory(
  path: string,
  entry: Dirent | undefined,
  issues: CorpusIssue[],
) {
  if (!entry?.isDirectory()) {
    issues.push({ file: path, message: "Expected a directory" });
    return undefined;
  }

  return readDirectory(path, issues);
}

export function readFile(
  path: string,
  entry: Dirent | undefined,
  issues: CorpusIssue[],
) {
  if (!entry) {
    issues.push({ file: path, message: "Missing required file" });
    return undefined;
  }

  if (!entry.isFile()) {
    issues.push({ file: path, message: "Expected a regular file" });
    return undefined;
  }

  try {
    return readFileSync(path);
  } catch (error) {
    issues.push({ file: path, message: `Cannot read file. ${error}` });
    return undefined;
  }
}

export function decodeText(
  path: string,
  bytes: Uint8Array,
  issues: CorpusIssue[],
) {
  try {
    // Retain a leading BOM so UTF-8 fixture text can round-trip to its original bytes.
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
      bytes,
    );
  } catch {
    issues.push({ file: path, message: "Expected valid UTF-8 text" });
    return undefined;
  }
}

export function parseJson(
  path: string,
  text: string,
  issues: CorpusIssue[],
): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    issues.push({ file: path, message: `Invalid JSON. ${error}` });
    return undefined;
  }
}

export function readRequiredText(
  path: string,
  entry: Dirent | undefined,
  issues: CorpusIssue[],
) {
  const bytes = readFile(path, entry, issues);

  if (!bytes) {
    return undefined;
  }

  const text = decodeText(path, bytes, issues);

  if (text === undefined) {
    return undefined;
  }

  if (text.trim() === "") {
    issues.push({ file: path, message: "File must contain non-blank text" });
    return undefined;
  }

  return text;
}

export function reportSchemaIssues(
  file: string,
  schemaIssues: readonly { path: readonly PropertyKey[]; message: string }[],
  issues: CorpusIssue[],
) {
  for (const issue of schemaIssues) {
    const field = issue.path.map(String).join(".") || "(root)";
    issues.push({ file, message: `${field}: ${issue.message}` });
  }
}

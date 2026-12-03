import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";

import type {
  CaseSnapshot,
  CorpusSnapshot,
} from "../../packages/core/src/corpus-data.js";
import { prepareSearchDocument } from "../../packages/core/src/search-engine.ts";
import { loadCorpus } from "./load-corpus.mts";
import type { Corpus } from "./load-corpus.mts";
import { verifyCases } from "./verify-cases.mts";

interface DataModule {
  filename: string;
  name: string;
  data: object;
}

export async function buildSnapshot(
  corpusDirectory: string,
  outputDirectory: string,
  quiet = false,
) {
  const source = loadCorpus(corpusDirectory);
  const { cases } = source;

  // A fresh pass gates distribution. The snapshot keeps the recorded historical evidence.
  const results = await verifyCases(cases, quiet);

  if (results.length !== cases.length) {
    throw new Error(
      "Core data generation requires all corpus reproducers to pass",
    );
  }

  // Reject edits made while reproducers were running against the corpus on disk.
  let currentSource: Corpus;
  try {
    currentSource = loadCorpus(corpusDirectory);
  } catch (cause) {
    throw new Error(
      "Corpus changed during verification. Retry with stable inputs.",
      { cause },
    );
  }

  if (!isDeepStrictEqual(source, currentSource)) {
    throw new Error(
      "Corpus changed during verification. Retry with stable inputs.",
    );
  }

  writeDataModules(outputDirectory, createDataModules(source));
  return results;
}

export function createDataModules({ categories, cases }: Corpus): DataModule[] {
  const snapshots: CaseSnapshot[] = [];
  const searchData = [];

  for (const { metadata, markdown, fixtureContents } of cases) {
    const encodedFixtures: Record<string, string> = {};

    for (const [id, content] of fixtureContents) {
      encodedFixtures[id] =
        typeof content === "string" ? content : content.toString("base64");
    }

    snapshots.push({ metadata, markdown, fixtureContents: encodedFixtures });
    searchData.push(prepareSearchDocument(metadata, markdown));
  }

  const corpus: CorpusSnapshot = { categories, cases: snapshots };
  return [
    { filename: "corpus-data", name: "corpus", data: corpus },
    { filename: "search-data", name: "searchData", data: searchData },
  ];
}

export function renderDataModule({ name, data }: DataModule): string {
  return `// Generated from the verified Oddstate corpus.\nexport const ${name} = ${JSON.stringify(data)};\n`;
}

function writeDataModules(outputDirectory: string, modules: DataModule[]) {
  mkdirSync(outputDirectory, { recursive: true });
  const temporaryDirectory = mkdtempSync(join(outputDirectory, ".corpus-"));
  const artifacts: string[] = [];

  try {
    // Finish writing both modules and declarations before replacing destination files.
    for (const { filename, name, data } of modules) {
      const script = `${filename}.js`;
      const declaration = `${filename}.d.ts`;
      writeFileSync(
        join(temporaryDirectory, script),
        renderDataModule({ filename, name, data }),
      );
      copyFileSync(
        new URL(`../../packages/core/src/${declaration}`, import.meta.url),
        join(temporaryDirectory, declaration),
      );
      artifacts.push(declaration, script);
    }

    for (const artifact of artifacts) {
      renameSync(
        join(temporaryDirectory, artifact),
        join(outputDirectory, artifact),
      );
    }
  } finally {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
}

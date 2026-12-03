import assert from "node:assert/strict";
import { createCipheriv } from "node:crypto";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { runInNewContext } from "node:vm";
import { gzipSync } from "node:zlib";

import type {
  CaseSnapshot,
  CorpusSnapshot,
} from "../packages/core/src/corpus-data.js";
import { prepareSearchDocument } from "../packages/core/src/search-engine.ts";

// Reuse the browser bundler and minifier already installed for the website.
const require = createRequire(
  new URL("../apps/web/package.json", import.meta.url),
);
const { webpack } = require("next/dist/compiled/webpack/webpack");
const swc = require("next/dist/build/swc");

const { values } = parseArgs({
  options: { "before-dist": { type: "string" } },
});
const coreDirectory = new URL("../packages/core/", import.meta.url);
const dist = fileURLToPath(new URL("dist/", coreDirectory));
const { corpus }: { corpus: CorpusSnapshot } = await import(
  new URL("dist/corpus-data.js", coreDirectory).href
);
await swc.loadBindings();

const project = mkdtempSync(join(tmpdir(), "oddstate-search-bundle-"));
try {
  for (const [caseCount, fixtureBytes] of [
    [3000, 1024],
    [1000, 16_384],
  ] as const) {
    const cases = createSyntheticCases(corpus, caseCount, fixtureBytes);
    const snapshot: CorpusSnapshot = { categories: corpus.categories, cases };
    const searchData = cases.map(({ metadata, markdown }) =>
      prepareSearchDocument(metadata, markdown),
    );
    const variants = [
      {
        name: "full",
        directory: values["before-dist"] ?? dist,
        entry: "@oddstate/core",
      },
      { name: "search", directory: dist, entry: "@oddstate/core/search" },
    ];

    let reference: string | undefined;
    for (const variant of variants) {
      const directory = join(
        project,
        `${caseCount}-${fixtureBytes}-${variant.name}`,
      );
      const core = join(directory, "node_modules", "@oddstate", "core");
      mkdirSync(core, { recursive: true });
      cpSync(
        new URL("package.json", coreDirectory),
        join(core, "package.json"),
      );
      const installedDist = join(core, "dist");
      cpSync(variant.directory, installedDist, { recursive: true });
      writeFileSync(
        join(installedDist, "corpus-data.js"),
        `export const corpus = ${JSON.stringify(snapshot)};\n`,
      );
      if (variant.name === "search") {
        writeFileSync(
          join(installedDist, "search-data.js"),
          `export const searchData = ${JSON.stringify(searchData)};\n`,
        );
      }

      const code = await bundle(directory, variant.entry);
      const context: { matches?: string } = {};
      runInNewContext(code, context, { timeout: 10_000 });
      assert.ok(context.matches && context.matches !== "[]");
      if (reference === undefined) {
        reference = context.matches;
      } else {
        assert.equal(context.matches, reference);
      }

      console.log(
        JSON.stringify({
          caseCount,
          fixtureBytes,
          entry: variant.name,
          minifiedBytes: Buffer.byteLength(code),
          gzipBytes: gzipSync(code).length,
        }),
      );
    }
  }
} finally {
  rmSync(project, { recursive: true, force: true });
}

function createSyntheticCases(
  template: CorpusSnapshot,
  count: number,
  bytes: number,
): CaseSnapshot[] {
  // A fixed seed makes high entropy fixture bytes reproducible across both bundles.
  const cipher = createCipheriv(
    "aes-256-ctr",
    Buffer.alloc(32),
    Buffer.alloc(16),
  );
  const cases: CaseSnapshot[] = [];
  for (let index = 0; index < count; index += 1) {
    const original = template.cases[index % template.cases.length];
    if (!original) {
      throw new Error("Build the canonical corpus before measuring bundles");
    }
    const id = `synthetic-${String(index).padStart(5, "0")}`;
    const section = `\n\n## Scenario ${index}\nTransfer ${id} and compare stored application records. The transport input ${index} has a separately encoded binary example.\n`;
    cases.push({
      metadata: {
        ...original.metadata,
        id,
        title: `${original.metadata.title} (${index})`,
        relatedCases: [],
        fixtures: [
          {
            id: "payload",
            file: "payload.bin",
            format: "binary",
            role: "input",
            description: "Seeded test payload.",
          },
        ],
      },
      markdown: original.markdown.repeat(2) + section,
      fixtureContents: {
        payload: cipher.update(Buffer.alloc(bytes)).toString("base64"),
      },
    });
  }
  return cases;
}

async function bundle(directory: string, entry: string): Promise<string> {
  const entryFile = join(directory, "entry.mjs");
  writeFileSync(
    entryFile,
    `import { searchCases } from ${JSON.stringify(entry)}; globalThis.matches = JSON.stringify(searchCases("line feed"));\n`,
  );
  await new Promise<void>((resolve, reject) => {
    webpack(
      {
        mode: "production",
        target: "web",
        entry: entryFile,
        output: { path: directory, filename: "bundle.js" },
        optimization: { minimize: false },
      },
      (
        error: Error | null,
        stats?: { hasErrors(): boolean; toString(options: object): string },
      ) => {
        if (error) {
          reject(error);
        } else if (!stats || stats.hasErrors()) {
          reject(new Error(stats?.toString({ all: false, errors: true })));
        } else {
          resolve();
        }
      },
    );
  });
  const code = readFileSync(join(directory, "bundle.js"), "utf8");
  const minified: { code: string } = await swc.minify(code, {
    compress: true,
    mangle: true,
  });
  return minified.code;
}

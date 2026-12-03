import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

import * as core from "@oddstate/core";
import { searchCases } from "@oddstate/core/search";

const corpus = process.argv[2];
const cli = join("node_modules", "oddstate", "dist", "index.js");
const json = (args) =>
  JSON.parse(
    execFileSync(process.execPath, [cli, "--json", ...args], {
      encoding: "utf8",
    }),
  );
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const categories = readJson(join(corpus, "categories.json"));
assert.deepEqual(core.listCategories(), categories);
assert.deepEqual(json(["categories"]), categories);

const expected = new Map();
for (const { id: category } of categories) {
  const directory = join(corpus, "cases", category);
  for (const id of readdirSync(directory)) {
    const path = join(directory, id);
    const metadata = readJson(join(path, "case.json"));
    expected.set(id, { path, metadata });
  }
}

const summaries = core.listCases();
assert.deepEqual(
  summaries.map(({ id }) => id),
  [...expected.keys()].sort(),
);
assert.deepEqual(json(["list"]), summaries);

let fixtures = 0;
for (const { id } of summaries) {
  const { path, metadata } = expected.get(id);
  const markdown = readFileSync(join(path, "README.md"), "utf8");
  assert.deepEqual(core.getCase(id), { ...metadata, markdown });
  assert.deepEqual(
    core.getRelatedCases(id).map((related) => related.id),
    metadata.relatedCases ?? [],
  );
  assert.deepEqual(
    searchCases(metadata.title),
    core.searchCases(metadata.title),
  );
  for (const { id: fixtureId, file } of metadata.fixtures) {
    const bytes = readFileSync(join(path, "fixtures", file));
    assert.deepEqual(
      Buffer.from(core.getFixture(id, fixtureId).content),
      bytes,
    );
    assert.deepEqual(
      execFileSync(process.execPath, [cli, "fixture", id, fixtureId]),
      bytes,
    );
    fixtures++;
  }
}

const queries = ["search", "TextDecoder", "split", "chunks"];
const [first] = json(queries);
assert.equal(first.id, "utf8-split-sequence");
assert.equal(json(["show", first.id]).id, first.id);
assert.deepEqual(json(["related", first.id]), core.getRelatedCases(first.id));
assert.deepEqual(
  json(["evidence", first.id]).verification,
  core.getCase(first.id).verification,
);
const fixture = json(["fixture", first.id, "second-chunk"]);
assert.deepEqual(
  Buffer.from(fixture.content, fixture.encoding),
  Buffer.from([0x92, 0xa1, 0x42, 0x0a]),
);

process.stdout.write(
  `Installed ESM APIs and CLI verified for ${summaries.length} cases and ${fixtures} fixtures.\n`,
);

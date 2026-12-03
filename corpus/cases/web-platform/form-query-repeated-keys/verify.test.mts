import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };

const fixtureFile = new URL("./fixtures/query.txt", import.meta.url);
const query = readFileSync(fixtureFile, "utf8");

test("form decoding preserves the order of repeated names and distinguishes + from %2B", () => {
  const parameters = new URLSearchParams(query);

  assert.deepEqual([...parameters], expected.entries);
  assert.deepEqual(parameters.getAll("tag"), expected.tags);
  assert.equal(parameters.get("tag"), expected.tags[0]);
});

test("bare and explicitly empty fields are present with empty values", () => {
  const parameters = new URLSearchParams(query);

  assert.equal(parameters.get("flag"), "");
  assert.equal(parameters.get("empty"), "");
  assert.equal(parameters.get("missing"), null);
});

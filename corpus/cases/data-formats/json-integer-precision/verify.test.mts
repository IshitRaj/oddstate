import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };

test("JSON.parse rounds an integer outside the safe range while preserving a decimal string", () => {
  const fixtureFile = new URL("./fixtures/input.json", import.meta.url);
  const input = readFileSync(fixtureFile, "utf8");

  // Parsing discards the distinction between these two raw literals.
  assert.match(input, /"rounded"\s*:\s*9007199254740993\s*,/);
  assert.match(input, /"sameValue"\s*:\s*9007199254740992\s*,/);

  const observed: unknown = JSON.parse(input);
  assert.deepEqual(observed, expected);
  assert.equal(Number.isSafeInteger(expected.rounded), false);
});

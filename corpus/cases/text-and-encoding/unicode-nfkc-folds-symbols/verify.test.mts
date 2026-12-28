import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why Unicode NFKC can change a product code", () => {
  const canonical = input.labels.map((label) => label.normalize("NFC"));
  const folded = input.labels.map((label) => label.normalize("NFKC"));
  assert.equal(new Set(canonical).size, 2);
  assert.deepEqual(folded, ["A1", "A1"]);
  assert.equal(new Set(folded).size, 1);
});

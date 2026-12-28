import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why slice() and substring() give different results for -1", () => {
  const dot = input.bare.lastIndexOf(".");
  assert.equal(dot, -1);
  assert.equal(input.bare.slice(dot), "s");
  assert.equal(input.bare.substring(dot), "notes");
  assert.equal(input.bare.substring(3, 1), "ot");
  const start = input.file.lastIndexOf(".");
  assert.ok(start >= 0);
  assert.equal(input.file.slice(start), ".md");
});

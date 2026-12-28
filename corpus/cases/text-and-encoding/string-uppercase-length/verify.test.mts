import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why uppercasing a word can change its length", () => {
  const upper = input.label.toUpperCase();
  assert.equal(upper, "STRASSE 8");
  assert.equal(input.label.indexOf("8"), 7);
  assert.equal(upper.indexOf("8"), 8);
  assert.equal(input.label.slice(upper.indexOf("8")), "");
});

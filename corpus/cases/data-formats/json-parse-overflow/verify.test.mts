import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JSON.parse() can return Infinity for a number", () => {
  const high = JSON.parse(input.large);
  const tooHigh = JSON.parse(input.overflow);
  assert.equal(Number.isFinite(high), true);
  assert.equal(tooHigh, Infinity);
  assert.equal(Number.isFinite(tooHigh), false);
  assert.equal(JSON.stringify(tooHigh), "null");
});

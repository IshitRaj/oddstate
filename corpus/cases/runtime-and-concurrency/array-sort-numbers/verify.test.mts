import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JavaScript sort() puts 10 before 2", () => {
  const textOrder = [...input.pages].sort();
  assert.deepEqual(textOrder, [1, 10, 2]);
  const ordered = [...input.pages].sort((a, b) => a - b);
  assert.deepEqual(ordered, [1, 2, 10]);
  assert.deepEqual(input.pages, [2, 10, 1]);
});

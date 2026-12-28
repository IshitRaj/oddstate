import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why includes(NaN) works but indexOf(NaN) returns -1", () => {
  const readings = input.values.map(Number);
  assert.equal(readings.includes(NaN), true);
  assert.equal(readings.indexOf(NaN), -1);
  const index = readings.findIndex(Number.isNaN);
  assert.equal(index, 1);
  assert.equal(input.values[index], "missing");
});

import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why map(parseInt) returns NaN for valid digits", () => {
  assert.deepEqual(input.values.map(parseInt), [10, NaN, 2]);
  assert.deepEqual(
    input.values.map((value) => parseInt(value, 10)),
    [10, 10, 10],
  );
  assert.equal(parseInt("10px", 10), 10);
});

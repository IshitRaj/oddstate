import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JavaScript every() returns true for an empty array", () => {
  assert.equal(input.reviews.every(Boolean), true);
  assert.equal(input.mixed.every(Boolean), false);
  const results = [input.reviews, input.mixed, input.approved].map(
    (reviews) => reviews.length > 0 && reviews.every(Boolean),
  );
  assert.deepEqual(results, [false, false, true]);
});

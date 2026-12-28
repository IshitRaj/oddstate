import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why reduce() throws on an empty array", () => {
  const selected = input.prices.filter((price) => price >= input.minimum);
  assert.throws(() => selected.reduce((a, b) => a + b), TypeError);
  assert.equal(
    selected.reduce((a, b) => a + b, 0),
    0,
  );
  assert.equal(
    input.prices.reduce((a, b) => a + b, 0),
    12,
  );
});

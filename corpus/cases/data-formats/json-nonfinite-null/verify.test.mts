import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JSON.stringify() turns NaN and Infinity into null", () => {
  const rates = [0 / input.attempts, input.successes / input.attempts, 1 / 2];
  assert.ok(Number.isNaN(rates[0]));
  assert.equal(rates[1], Infinity);
  assert.equal(JSON.stringify(rates), "[null,null,0.5]");
  assert.deepEqual(rates.map(Number.isFinite), [false, false, true]);
  assert.equal(Number.isFinite(0), true);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("JavaScript getDay() vs getDate() on a Sunday", () => {
  const day = new Date(input.instant);
  assert.equal(day.getUTCDay(), 0);
  assert.equal(day.getUTCDate(), 14);
  const mondayFirst = (day.getUTCDay() + 6) % 7;
  assert.equal(mondayFirst, 6);
});

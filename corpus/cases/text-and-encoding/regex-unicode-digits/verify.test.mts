import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JavaScript regex \\d misses Arabic-Indic digits", () => {
  assert.ok(/^\d+$/u.test(input.ascii));
  assert.equal(/^\d+$/u.test(input.arabic), false);
  assert.ok(/^\p{Decimal_Number}+$/u.test(input.arabic));
  assert.ok(Number.isNaN(Number(input.arabic)));
});

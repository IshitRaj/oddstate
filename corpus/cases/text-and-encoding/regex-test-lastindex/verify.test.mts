import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JavaScript RegExp.test() alternates true and false", () => {
  const pattern = /^\d+$/g;
  assert.equal(pattern.test(input.ticket), true);
  assert.equal(pattern.lastIndex, 4);
  assert.equal(pattern.test(input.ticket), false);
  assert.equal(pattern.lastIndex, 0);
  assert.equal(pattern.test(input.ticket), true);
  const valid = /^\d+$/;
  assert.ok(valid.test(input.ticket) && valid.test(input.ticket));
});

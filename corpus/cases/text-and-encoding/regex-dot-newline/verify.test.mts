import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why a JavaScript regex with m still stops at a newline", () => {
  assert.equal(/\[.*\]/m.test(input.note), false);
  assert.equal(/^second/m.test(input.note), true);
  assert.equal(/\[.*\]/s.test(input.note), true);
});

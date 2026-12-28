import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why map() skips an array created with new Array(3)", () => {
  const slots = new Array(input.pages);
  const skipped = slots.map((_, i) => i + 1);
  assert.equal(skipped.length, 3);
  assert.equal(Object.hasOwn(skipped, 0), false);
  const pages = Array.from({ length: input.pages }, (_, i) => i + 1);
  assert.deepEqual(pages, [1, 2, 3]);
});

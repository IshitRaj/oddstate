import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why splice() deletes the last item after a failed search", () => {
  const queue = [...input.queue];
  const index = queue.indexOf(input.missing);
  assert.equal(index, -1);
  assert.deepEqual(queue.splice(index, 1), ["B"]);
  const safe = [...input.queue];
  if (index >= 0) {
    safe.splice(index, 1);
  }
  assert.deepEqual(safe, ["A", "B"]);
});

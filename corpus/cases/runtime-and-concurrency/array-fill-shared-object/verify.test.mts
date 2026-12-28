import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why Array.fill() changes every row at once", () => {
  const counter = { count: input.initial };
  const shared = new Array<typeof counter>(input.size).fill(counter);
  const sharedFirst = shared[0];
  assert.ok(sharedFirst);
  sharedFirst.count++;
  assert.deepEqual(
    shared.map((row) => row.count),
    [1, 1, 1],
  );
  const rows = Array.from({ length: input.size }, () => ({
    count: input.initial,
  }));
  const first = rows[0];
  assert.ok(first);
  first.count++;
  assert.deepEqual(
    rows.map((row) => row.count),
    [1, 0, 0],
  );
});

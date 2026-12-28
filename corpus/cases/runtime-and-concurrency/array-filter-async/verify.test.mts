import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why filter() keeps every item with an async callback", async () => {
  const kept = input.stock.filter(async (count) => count > 0);
  assert.deepEqual(kept, [0, 5]);
  const available = await Promise.all(
    input.stock.map(async (count) => count > 0),
  );
  assert.deepEqual(available, [false, true]);
  assert.deepEqual(
    input.stock.filter((_, i) => available[i]),
    [5],
  );
});

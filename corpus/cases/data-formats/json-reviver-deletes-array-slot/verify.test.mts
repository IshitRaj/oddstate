import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };

function queueFrom(document: unknown): unknown[] {
  assert.ok(document && typeof document === "object" && "queue" in document);
  assert.ok(Array.isArray(document.queue));
  return document.queue;
}

function visitedByMap(queue: unknown[]) {
  const visited: number[] = [];
  queue.map((_value, index) => visited.push(index));
  return visited;
}

test("reviver deletion preserves length and creates a non-visited index", () => {
  const raw = readFileSync(
    new URL("./fixtures/queue.json", import.meta.url),
    "utf8",
  );
  const dense = queueFrom(JSON.parse(raw));
  const sparse = queueFrom(
    JSON.parse(raw, (_key, value: unknown) =>
      value === null ? undefined : value,
    ),
  );

  assert.equal(dense.length, expected.length);
  assert.equal(sparse.length, expected.length);
  assert.equal(Object.hasOwn(dense, 1), true);
  assert.equal(Object.hasOwn(sparse, 1), false);
  assert.equal(sparse[2], dense[2]);
  assert.deepEqual(visitedByMap(dense), expected.dense);
  assert.deepEqual(visitedByMap(sparse), expected.sparse);
  assert.equal(JSON.stringify(sparse), JSON.stringify(dense));
});

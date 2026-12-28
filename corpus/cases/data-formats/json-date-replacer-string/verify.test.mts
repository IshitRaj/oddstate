import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why a JSON.stringify() replacer sees a string for a Date", () => {
  const start = new Date(input.start);
  const wire = JSON.stringify({ start }, (key, value) =>
    value instanceof Date ? value.getTime() : value,
  );
  assert.equal(wire, '{"start":"2024-01-01T00:00:00.000Z"}');
  assert.ok(Number.isFinite(start.getTime()));
  assert.equal(
    JSON.stringify({ start: start.getTime() }),
    '{"start":1704067200000}',
  );
});

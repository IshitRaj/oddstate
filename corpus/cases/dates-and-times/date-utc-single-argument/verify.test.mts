import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why Date.UTC(2024) and new Date(2024) disagree", () => {
  assert.equal(new Date(input.year).toISOString(), "1970-01-01T00:00:02.024Z");
  const start = Date.UTC(input.year);
  assert.equal(typeof start, "number");
  assert.equal(new Date(start).toISOString(), "2024-01-01T00:00:00.000Z");
});

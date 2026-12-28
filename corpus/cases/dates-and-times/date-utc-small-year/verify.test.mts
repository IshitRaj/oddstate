import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why Date.UTC() turns year 42 into 1942", () => {
  const shorthand = new Date(Date.UTC(input.year, 0, 1));
  assert.equal(shorthand.getUTCFullYear(), 1942);
  const archive = new Date(0);
  archive.setUTCFullYear(input.year, 0, 1);
  assert.equal(archive.toISOString(), "0042-01-01T00:00:00.000Z");
});

import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why Date.UTC() turns month 12 into January", () => {
  const { year, month, day } = input;
  const shifted = new Date(Date.UTC(year, month, day));
  assert.equal(shifted.toISOString().slice(0, 10), "2026-01-01");
  const chosen = new Date(Date.UTC(year, month - 1, day));
  assert.equal(chosen.toISOString().slice(0, 10), "2025-12-01");
});

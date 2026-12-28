import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why a JavaScript timestamp shows a date in 1970", () => {
  const early = new Date(input.seconds);
  assert.equal(early.toISOString().slice(0, 10), "1970-01-20");
  const delivery = new Date(input.seconds * 1000);
  assert.equal(delivery.toISOString(), "2024-01-01T00:00:00.000Z");
});

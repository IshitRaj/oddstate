import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JSON loses the minus sign in -0", () => {
  const reading = JSON.parse(input.raw);
  assert.equal(reading === 0, true);
  assert.ok(Object.is(reading, -0));
  const wire = JSON.stringify(reading);
  assert.equal(wire, "0");
  assert.equal(Object.is(JSON.parse(wire), -0), false);
});

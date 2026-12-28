import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why toISOString() changes the time and drops the offset", () => {
  const departure = new Date(input.local);
  assert.equal(departure.getTime(), Date.parse(input.utc));
  assert.equal(departure.toISOString(), input.utc);
  assert.notEqual(departure.toISOString(), input.local);
});

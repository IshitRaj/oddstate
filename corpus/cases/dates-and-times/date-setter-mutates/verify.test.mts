import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why changing one JavaScript Date changes another", () => {
  const start = new Date(input.arrival);
  const end = start;
  const result = end.setUTCDate(end.getUTCDate() + 1);
  assert.equal(start.getUTCDate(), 9);
  assert.equal(result, start.getTime());
  const arrival = new Date(input.arrival);
  const departure = new Date(arrival);
  departure.setUTCDate(departure.getUTCDate() + 1);
  assert.equal(arrival.getUTCDate(), 8);
  assert.equal(departure.getUTCDate(), 9);
});

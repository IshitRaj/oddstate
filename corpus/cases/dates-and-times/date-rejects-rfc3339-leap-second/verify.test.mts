import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("Date.parse accepts neighbouring labels and rejects the announced leap second", () => {
  assert.equal(Date.parse(input.before), expected.before);
  assert.equal(Date.parse(input.leap), NaN);
  assert.equal(Date.parse(input.after), expected.after);
});

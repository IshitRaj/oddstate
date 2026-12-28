import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why split() with a limit drops the rest of the string", () => {
  assert.deepEqual(input.setting.split("=", 2), ["filter", "team"]);
  const index = input.setting.indexOf("=");
  assert.ok(index >= 0);
  assert.equal(input.setting.slice(index + 1), "team=blue");
  assert.equal(input.incomplete.indexOf("="), -1);
});

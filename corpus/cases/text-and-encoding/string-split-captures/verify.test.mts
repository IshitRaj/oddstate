import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JavaScript split() keeps the separators", () => {
  assert.deepEqual(input.names.split(/(,|;)/), ["Ada", ",", "Bo", ";", "Cy"]);
  assert.deepEqual(input.names.split(/(?:,|;)/), ["Ada", "Bo", "Cy"]);
  assert.deepEqual(input.names.split(/[,;]/), ["Ada", "Bo", "Cy"]);
});

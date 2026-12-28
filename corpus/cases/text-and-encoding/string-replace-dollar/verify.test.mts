import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JavaScript replace() changes dollar signs", () => {
  assert.equal(input.template.replace("NAME", input.name), "Hello NAME Co");
  assert.equal(
    input.template.replace("NAME", () => input.name),
    "Hello $& Co",
  );
});

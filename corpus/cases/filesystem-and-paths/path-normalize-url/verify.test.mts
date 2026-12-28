import assert from "node:assert/strict";
import { posix } from "node:path";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why path.normalize() turns https:// into https:/", () => {
  assert.equal(posix.normalize(input.asset), "https:/example.org/logo.svg");
  assert.equal(new URL(input.asset).href, "https://example.org/logo.svg");
});

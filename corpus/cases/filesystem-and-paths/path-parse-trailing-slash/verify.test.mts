import assert from "node:assert/strict";
import { posix } from "node:path";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why path.parse() loses a trailing slash", () => {
  const parts = posix.parse(input.folder);
  assert.equal(posix.format(parts), "/assets/icons");
  assert.deepEqual(parts, posix.parse("/assets/icons"));
  assert.equal(posix.normalize(input.folder), input.folder);
});

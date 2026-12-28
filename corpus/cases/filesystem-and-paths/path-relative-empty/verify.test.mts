import assert from "node:assert/strict";
import { posix } from "node:path";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why path.relative() returns an empty string", () => {
  const label = posix.relative(input.root, input.folder);
  assert.equal(label, "");
  assert.equal(label || ".", ".");
  assert.equal(posix.relative(input.root, "/work/src"), "src");
});

import assert from "node:assert/strict";
import { posix } from "node:path";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("a later POSIX root changes resolution but leaves joining relative to the base", () => {
  assert.equal(posix.join(input.base, input.absolute), expected.joinAbsolute);
  assert.equal(
    posix.resolve(input.base, input.absolute),
    expected.resolveAbsolute,
  );
  assert.equal(posix.join(input.base, input.relative), expected.relative);
  assert.equal(posix.resolve(input.base, input.relative), expected.relative);
});

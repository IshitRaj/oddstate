import assert from "node:assert/strict";
import { posix } from "node:path";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why path.format() ignores a new file extension", () => {
  const parts = posix.parse(input.source);
  assert.equal(posix.format({ ...parts, ext: input.extension }), input.source);
  const { dir, name } = parts;
  assert.equal(
    posix.format({ dir, name, ext: input.extension }),
    "/img/sky.webp",
  );
});

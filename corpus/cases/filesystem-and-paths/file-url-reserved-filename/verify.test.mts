import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("file URL conversion preserves literal percent and hash characters", () => {
  const options = { windows: false };
  const converted = pathToFileURL(input.path, options);
  assert.equal(converted.href, expected.url);
  assert.equal(converted.pathname, expected.pathname);
  assert.equal(fileURLToPath(converted, options), input.path);

  const interpolated = new URL("file://" + input.path);
  assert.equal(interpolated.hash, expected.interpolatedHash);
  assert.equal(fileURLToPath(interpolated, options), expected.interpolatedPath);
});

import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("the UTF-8 byte count determines whether the field fits", () => {
  const encoder = new TextEncoder();
  const results = input.values.map((value) => {
    const utf8Bytes = encoder.encode(value).byteLength;

    return {
      codeUnits: value.length,
      utf8Bytes,
      fits: utf8Bytes <= input.maxBytes,
    };
  });

  assert.deepEqual(results, expected);
});

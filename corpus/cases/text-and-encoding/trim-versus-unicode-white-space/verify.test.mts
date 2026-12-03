import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("NEL and BOM reverse the outcome between the two trimming rules", () => {
  const results = input.wrappers.map((codePoint) => {
    const marker = String.fromCodePoint(codePoint);
    const padded = marker + input.field + marker;
    return {
      trimmed: padded.trim() === input.field,
      unicode:
        padded.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, "") ===
        input.field,
    };
  });
  assert.deepEqual(results, expected);
});

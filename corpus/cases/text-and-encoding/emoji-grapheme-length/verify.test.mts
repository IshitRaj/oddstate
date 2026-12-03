import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("a joined emoji has different code unit, code point and grapheme counts", () => {
  const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
  const counts = input.map((label) => ({
    codeUnits: label.length,
    codePoints: [...label].length,
    graphemes: Array.from(segmenter.segment(label), ({ segment }) => segment),
  }));

  assert.deepEqual(counts, expected);
});

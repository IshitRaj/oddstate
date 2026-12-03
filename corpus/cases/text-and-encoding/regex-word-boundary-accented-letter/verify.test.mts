import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("word segmentation sees the accented token a regex boundary misses", () => {
  const regex = input.words.map((word) =>
    new RegExp("\\b" + word + "\\b", "u").test(input.line),
  );
  const segmenter = new Intl.Segmenter(input.locale, { granularity: "word" });
  const tokens = new Set(
    [...segmenter.segment(input.line)]
      .filter(({ isWordLike }) => isWordLike)
      .map(({ segment }) => segment),
  );
  assert.deepEqual(regex, expected.regex);
  assert.deepEqual(
    input.words.map((word) => tokens.has(word)),
    expected.segments,
  );
});

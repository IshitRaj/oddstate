import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("missing padding is accepted by both decoders, but the URL alphabet is not", () => {
  for (const text of [input.standard, input.unpadded, input.urlSafe]) {
    assert.deepEqual(Array.from(Buffer.from(text, "base64")), expected);
  }

  for (const text of [input.standard, input.unpadded]) {
    const binary = atob(text);
    assert.deepEqual(
      Array.from(binary, (character) => character.charCodeAt(0)),
      expected,
    );
  }
  assert.throws(() => atob(input.urlSafe), { name: "InvalidCharacterError" });
});

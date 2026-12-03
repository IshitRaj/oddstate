import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };

const withBom = readFileSync(
  new URL("./fixtures/with-bom.bin", import.meta.url),
);
const withoutBom = readFileSync(
  new URL("./fixtures/without-bom.bin", import.meta.url),
);

test("the default UTF-8 decoder makes both fixtures parse as the same JSON", () => {
  const decoder = new TextDecoder("utf-8");
  const decoded = decoder.decode(withBom);

  assert.equal(decoded, decoder.decode(withoutBom));
  assert.deepEqual(JSON.parse(decoded), expected);
});

test("ignoreBOM retains the leading marker and JSON.parse rejects it", () => {
  const decoder = new TextDecoder("utf-8", { ignoreBOM: true });
  const decoded = decoder.decode(withBom);

  assert.equal(decoded, "\uFEFF" + decoder.decode(withoutBom));
  assert.throws(() => JSON.parse(decoded), SyntaxError);
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };

const firstChunk = readFileSync(
  new URL("./fixtures/first-chunk.bin", import.meta.url),
);
const secondChunk = readFileSync(
  new URL("./fixtures/second-chunk.bin", import.meta.url),
);

test("a streaming decoder preserves a four-byte character split across chunks", () => {
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const prefix = decoder.decode(firstChunk, { stream: true });
  const suffix = decoder.decode(secondChunk, { stream: true });
  const final = decoder.decode();

  assert.equal(prefix + suffix + final, expected.streamed);
});

test("separate decodes replace a truncated sequence and stray continuation bytes", () => {
  const decoder = new TextDecoder("utf-8");
  const independentChunks = [
    decoder.decode(firstChunk),
    decoder.decode(secondChunk),
  ];

  assert.deepEqual(independentChunks, expected.independentChunks);
});

test("a final flush rejects an incomplete sequence in fatal mode", () => {
  const decoder = new TextDecoder("utf-8", { fatal: true });
  decoder.decode(firstChunk, { stream: true });

  assert.throws(() => decoder.decode(), TypeError);
});

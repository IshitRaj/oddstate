import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("the backing array and Buffer payload cover different byte ranges", () => {
  const frame = Buffer.from(Uint8Array.from(input.frame).buffer);
  const payload = frame.subarray(input.payloadStart, input.payloadEnd);

  assert.deepEqual(
    Array.from(new Uint8Array(payload.buffer)),
    expected.wholeBackingBytes,
  );

  const { buffer, byteOffset, byteLength } = payload;
  const bytes = new Uint8Array(buffer, byteOffset, byteLength);
  assert.deepEqual(Array.from(bytes), expected.payloadBytes);
  assert.equal(
    new DataView(buffer, byteOffset, byteLength).getUint16(0),
    expected.payloadValue,
  );
});

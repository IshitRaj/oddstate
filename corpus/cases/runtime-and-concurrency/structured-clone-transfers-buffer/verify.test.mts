import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("copying keeps source views usable while transfer detaches all of them", () => {
  const bytes = Uint8Array.from(input.bytes);
  const sibling = bytes.subarray(input.siblingStart);
  const header = new DataView(bytes.buffer);

  const copied = structuredClone(bytes);
  assert.deepEqual(Array.from(copied), expected.receivedBytes);
  assert.deepEqual(Array.from(sibling), expected.siblingBytes);
  assert.equal(header.getUint8(0), expected.receivedBytes[0]);

  const moved = structuredClone(bytes, { transfer: [bytes.buffer] });
  assert.deepEqual(Array.from(moved), expected.receivedBytes);
  assert.equal(bytes.buffer.byteLength, expected.detachedByteLength);
  assert.equal(bytes.byteLength, expected.detachedByteLength);
  assert.equal(sibling.byteLength, expected.detachedByteLength);
  assert.throws(() => header.getUint8(0), TypeError);
});

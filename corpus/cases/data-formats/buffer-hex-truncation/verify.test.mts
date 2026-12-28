import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why Buffer.from() silently cuts a hex string short", () => {
  assert.equal(Buffer.from(input.invalid, "hex").toString(), "A");
  assert.equal(Buffer.from(input.odd, "hex").toString(), "A");
  const pairs = /^(?:[a-f0-9]{2})+$/i;
  assert.deepEqual(
    [input.invalid, input.odd, input.valid].map((s) => pairs.test(s)),
    [false, false, true],
  );
  assert.equal(Buffer.from(input.valid, "hex").toString(), "AB");
});

import assert from "node:assert/strict";
import { test } from "node:test";

import input from "./fixtures/input.json" with { type: "json" };

test("NFC at insertion and lookup matches two canonically equivalent keys", () => {
  assert.notEqual(input.storedKey, input.lookupKey);

  const rawKeys = new Map([[input.storedKey, input.value]]);
  assert.equal(rawKeys.get(input.lookupKey), undefined);

  const normalizedKeys = new Map([
    [input.storedKey.normalize("NFC"), input.value],
  ]);
  assert.equal(
    normalizedKeys.get(input.lookupKey.normalize("NFC")),
    input.value,
  );
});

test("NFC preserves the distinction between a ligature and its compatibility equivalent", () => {
  assert.notEqual(
    input.ligature.normalize("NFC"),
    input.letters.normalize("NFC"),
  );
  assert.equal(input.ligature.normalize("NFKC"), input.letters);
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";

import expected from "./fixtures/expected.json" with { type: "json" };

test("gunzip consumes both members in one input", () => {
  const first = readFileSync(
    new URL("./fixtures/first-member.bin", import.meta.url),
  );
  const combined = readFileSync(
    new URL("./fixtures/combined-members.bin", import.meta.url),
  );

  assert.deepEqual(combined.subarray(0, first.length), first);
  assert.equal(gunzipSync(first).toString("utf8"), expected.firstLine);
  assert.equal(
    gunzipSync(combined.subarray(first.length)).toString("utf8"),
    expected.secondLine,
  );
  assert.equal(
    gunzipSync(combined).toString("utf8"),
    expected.firstLine + expected.secondLine,
  );
});

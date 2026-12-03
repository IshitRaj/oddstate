import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { inflateRawSync, inflateSync } from "node:zlib";

import expected from "./fixtures/expected.json" with { type: "json" };

test("each decoder expects different framing around the same compressed blocks", () => {
  const raw = readFileSync(new URL("./fixtures/raw.bin", import.meta.url));
  const wrapped = readFileSync(new URL("./fixtures/zlib.bin", import.meta.url));

  assert.equal(inflateRawSync(raw).toString("utf8"), expected.reading);
  assert.equal(inflateSync(wrapped).toString("utf8"), expected.reading);
  assert.throws(() => inflateSync(raw), { code: "Z_DATA_ERROR" });
  assert.throws(() => inflateRawSync(wrapped), { code: "Z_DATA_ERROR" });
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("matching in binary32 excludes the no-data pixel", () => {
  const bytes = readFileSync(
    new URL("./fixtures/samples.bin", import.meta.url),
  );
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const samples: number[] = [];
  for (
    let offset = 0;
    offset < view.byteLength;
    offset += Float32Array.BYTES_PER_ELEMENT
  ) {
    samples.push(view.getFloat32(offset, true));
  }

  assert.deepEqual(samples, expected.samples);
  assert.deepEqual(
    samples.filter((sample) => sample !== input.noData),
    expected.samples,
  );
  const binary32NoData = Math.fround(input.noData);
  assert.deepEqual(
    samples.filter((sample) => sample !== binary32NoData),
    expected.valid,
  );
});

import assert from "node:assert/strict";
import { createReadStream, readFileSync } from "node:fs";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("read streams include their last byte while buffer views exclude it", async () => {
  const file = new URL("./fixtures/letters.txt", import.meta.url);
  const whole = readFileSync(file);
  for (const [index, { start, end }] of input.entries()) {
    const result = expected[index];
    assert.ok(result);
    const chunks: Buffer[] = [];
    for await (const chunk of createReadStream(file, { start, end })) {
      assert.ok(Buffer.isBuffer(chunk));
      chunks.push(chunk);
    }
    assert.equal(Buffer.concat(chunks).toString("utf8"), result.file);
    assert.equal(whole.subarray(start, end).toString("utf8"), result.buffer);
  }
});

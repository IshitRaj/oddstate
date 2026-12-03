import assert from "node:assert/strict";
import { once } from "node:events";
import { PassThrough } from "node:stream";
import { pipeline } from "node:stream/promises";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("the same received prefix can be followed by success or failure", async () => {
  for (const endNormally of [true, false]) {
    const source = new PassThrough();
    const destination = new PassThrough();
    const received = once(destination, "data");
    const complete = pipeline(source, destination);

    source.write(input.prefix);
    const [chunk] = await received;
    assert.ok(Buffer.isBuffer(chunk));
    assert.equal(chunk.toString("utf8"), input.prefix);

    if (endNormally) {
      source.end();
      await complete;
    } else {
      source.destroy();
      await assert.rejects(complete, { code: expected.earlyClose });
    }
  }
});

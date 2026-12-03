import assert from "node:assert/strict";
import { once } from "node:events";
import { Writable } from "node:stream";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("a false write result still delivers the chunk once", async (context) => {
  const received: string[] = [];
  const pending: { complete?: () => void } = {};
  const sink = new Writable({
    highWaterMark: input.highWaterMark,
    write(chunk: Buffer, _encoding, done) {
      received.push(chunk.toString("utf8"));
      pending.complete = done;
    },
  });
  context.after(() => {
    sink.destroy();
  });
  const drain = once(sink, "drain");

  assert.equal(sink.write(input.chunk), expected.canContinue);
  assert.deepEqual(received, expected.received);
  assert.equal(sink.writableNeedDrain, true);

  assert.ok(pending.complete);
  pending.complete();
  await drain;
  assert.equal(sink.writableNeedDrain, false);
  assert.deepEqual(received, expected.received);
});

import assert from "node:assert/strict";
import { EventEmitter, once } from "node:events";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

function emitBatch(emitter: EventEmitter) {
  process.nextTick(() => {
    emitter.emit(input.first.name, input.first.payload);
    emitter.emit(input.second.name, input.second.payload);
  });
}

test("registering the second listener after the first await misses the batch", async () => {
  const emitter = new EventEmitter();
  const controller = new AbortController();
  emitBatch(emitter);

  assert.deepEqual(await once(emitter, input.first.name), expected.first);
  const late = once(emitter, input.second.name, { signal: controller.signal });
  const rejection = assert.rejects(late, { name: expected.lateError });

  await setImmediate();
  controller.abort();
  await rejection;
});

test("registering both listeners first captures both events", async () => {
  const emitter = new EventEmitter();
  const first = once(emitter, input.first.name);
  const second = once(emitter, input.second.name);
  emitBatch(emitter);

  assert.deepEqual(await Promise.all([first, second]), [
    expected.first,
    expected.second,
  ]);
});

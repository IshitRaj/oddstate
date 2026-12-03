import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { EventEmitter } from "node:events";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("an ordinary listener sees emission context unless it restores a snapshot", () => {
  const storage = new AsyncLocalStorage<string>();
  const emitter = new EventEmitter();
  const observed = storage.run(input.subscribeContext, () => {
    const runInRequest = AsyncLocalStorage.snapshot();
    const result: Record<
      string,
      { context: string | undefined; payload: string }
    > = {};

    emitter.once(input.event, (payload: string) => {
      result.ordinary = { context: storage.getStore(), payload };
    });
    emitter.once(input.event, (payload: string) => {
      runInRequest(() => {
        result.captured = { context: storage.getStore(), payload };
      });
    });
    return result;
  });

  storage.run(input.emitContext, () =>
    emitter.emit(input.event, input.payload),
  );
  assert.deepEqual(observed, expected);
});

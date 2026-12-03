import assert from "node:assert/strict";
import { EventEmitter, once } from "node:events";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("a pending write can complete after the aggregate rejects", async () => {
  const log: string[] = [];
  const gate = new EventEmitter();
  const pendingWrite = once(gate, "release").then(() => {
    log.push(input.record);
  });
  const failure = new Error(input.failure);

  const batch = Promise.all([pendingWrite, Promise.reject(failure)]);

  await assert.rejects(batch, { message: input.failure });
  assert.deepEqual(log, expected.atRejection);

  gate.emit("release");
  await pendingWrite;
  assert.deepEqual(log, expected.afterPendingWrite);
});

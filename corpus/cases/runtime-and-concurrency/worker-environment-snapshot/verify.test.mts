import assert from "node:assert/strict";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Worker } from "node:worker_threads";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("the parent and worker retain independent values after creation", async (context) => {
  const { key, original, updated, workerWrite } = input;
  const previousValue = process.env[key];
  context.after(() => {
    if (previousValue === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = previousValue;
    }
  });

  const source = readFileSync(
    new URL("./fixtures/worker.txt", import.meta.url),
    "utf8",
  );
  process.env[key] = original;
  const worker = new Worker(source, { eval: true });
  context.after(async () => {
    await worker.terminate();
  });

  process.env[key] = updated;
  const reply = once(worker, "message");
  worker.postMessage({ key, workerWrite });

  const [reported] = await reply;
  assert.deepEqual(reported, expected.worker);
  assert.equal(process.env[key], expected.parentAfterWrite);
});

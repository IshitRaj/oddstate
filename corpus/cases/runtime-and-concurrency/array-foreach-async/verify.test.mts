import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why await forEach() finishes before async callbacks", async () => {
  const done = new Set();
  await input.jobs.forEach(async (job) => {
    await Promise.resolve();
    await Promise.resolve();
    done.add(job);
  });
  assert.equal(done.size, 0);
  await Promise.resolve();
  assert.equal(done.size, 2);
  const saved = await Promise.all(
    input.jobs.map(async (job) => job.toUpperCase()),
  );
  assert.deepEqual(saved, ["INVOICE", "RECEIPT"]);
});

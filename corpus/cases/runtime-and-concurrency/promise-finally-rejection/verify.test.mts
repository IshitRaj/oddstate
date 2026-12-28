import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why Promise.finally() can hide the original error", async () => {
  const failed = Promise.reject(new Error(input.work));
  await assert.rejects(
    failed.finally(() => "closed"),
    /Import failed/,
  );
  await assert.rejects(
    failed.finally(() => {
      throw new Error(input.cleanup);
    }),
    /Close failed/,
  );
  await assert.rejects(
    Promise.resolve("saved").finally(() =>
      Promise.reject(new Error(input.cleanup)),
    ),
    /Close failed/,
  );
});

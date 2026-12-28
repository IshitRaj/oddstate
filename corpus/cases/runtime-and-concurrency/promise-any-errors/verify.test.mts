import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Where Promise.any() puts the individual errors", async () => {
  const backup = Promise.reject(input.backup);
  const primary = backup.catch(() => Promise.reject(input.primary));
  await assert.rejects(Promise.any([primary, backup]), (error) => {
    assert.ok(error instanceof AggregateError);
    assert.deepEqual(error.errors, ["timeout", "offline"]);
    return true;
  });
  assert.equal(await Promise.any([backup, Promise.resolve("ok")]), "ok");
});

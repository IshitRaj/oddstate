import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("merge patch preserves object siblings and replaces array elements", (context) => {
  const database = new DatabaseSync(":memory:");
  context.after(() => database.close());
  const row = database
    .prepare("SELECT json_patch(?, ?) AS patched")
    .get(JSON.stringify(input.original), JSON.stringify(input.patch));
  const patched = row?.patched;
  assert.ok(typeof patched === "string");
  assert.deepEqual(JSON.parse(patched), expected);
});

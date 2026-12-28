import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

test("Why SQLite trim() removes more than a suffix", (context) => {
  const db = new DatabaseSync(":memory:");
  context.after(() => db.close());
  const query = readFileSync(
    new URL("./fixtures/query.txt", import.meta.url),
    "utf8",
  );
  const row = db.prepare(query).get();
  assert.deepEqual({ ...row }, { trimmed: "ale", stem: "sales" });
});

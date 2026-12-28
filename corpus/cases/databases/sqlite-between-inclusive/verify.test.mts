import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

test("Why SQLite BETWEEN counts midnight twice", (context) => {
  const db = new DatabaseSync(":memory:");
  context.after(() => db.close());
  const query = readFileSync(
    new URL("./fixtures/query.txt", import.meta.url),
    "utf8",
  );
  const row = db.prepare(query).get();
  assert.deepEqual({ ...row }, { day_one: 1, day_two: 1, only_first: 0 });
});

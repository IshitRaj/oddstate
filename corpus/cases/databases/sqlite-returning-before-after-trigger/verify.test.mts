import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("the returned revision reflects the update before the AFTER trigger", (context) => {
  const database = new DatabaseSync(":memory:");
  context.after(() => database.close());
  database.exec(
    readFileSync(new URL("./fixtures/setup.txt", import.meta.url), "utf8"),
  );

  const results = database
    .prepare(
      "UPDATE documents SET title = ? WHERE id = 1 RETURNING title, revision",
    )
    .all(input.title)
    .map(({ title, revision }) => [title, revision]);
  assert.deepEqual(results, [expected.returned]);
  const row = database
    .prepare("SELECT title, revision FROM documents WHERE id = 1")
    .get();
  assert.deepEqual([row?.title, row?.revision], expected.stored);
});

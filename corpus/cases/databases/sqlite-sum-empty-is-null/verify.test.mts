import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };

test("empty and all-NULL inputs differ from a real zero sum", (context) => {
  const database = new DatabaseSync(":memory:");
  context.after(() => database.close());
  database.exec(
    readFileSync(new URL("./fixtures/setup.txt", import.meta.url), "utf8"),
  );
  const query = database.prepare(
    "SELECT sum(cents) AS sum, total(cents) AS total, count(cents) AS present FROM payments WHERE kind = ?",
  );

  for (const [kind, values] of Object.entries(expected)) {
    const row = query.get(kind);
    assert.ok(row);
    assert.deepEqual([row.sum, row.total, row.present], values);
  }
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };

test("default RANGE includes all peers while ROWS can advance one entry at a time", (context) => {
  const database = new DatabaseSync(":memory:");
  context.after(() => database.close());
  database.exec(
    readFileSync(new URL("./fixtures/setup.txt", import.meta.url), "utf8"),
  );
  const rows = database
    .prepare(
      `
    SELECT id, sum(cents) OVER (ORDER BY recorded) AS shared,
      sum(cents) OVER (
        ORDER BY recorded, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
      ) AS per_row
    FROM payments ORDER BY recorded, id
  `,
    )
    .all();
  assert.deepEqual(
    rows.map(({ id, shared, per_row }) => [id, shared, per_row]),
    expected,
  );
});

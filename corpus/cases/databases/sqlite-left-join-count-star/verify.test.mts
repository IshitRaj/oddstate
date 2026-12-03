import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };

test("a null-extended row counts for COUNT(*) only", (context) => {
  const database = new DatabaseSync(":memory:");
  context.after(() => database.close());
  database.exec(
    readFileSync(new URL("./fixtures/setup.txt", import.meta.url), "utf8"),
  );
  const rows = database
    .prepare(
      `
    SELECT projects.id, count(*) AS joined, count(issues.id) AS matched
    FROM projects LEFT JOIN issues ON projects.id = issues.project_id
    GROUP BY projects.id ORDER BY projects.id
  `,
    )
    .all();

  assert.deepEqual(
    rows.map(({ id, joined, matched }) => [id, joined, matched]),
    expected,
  );
});

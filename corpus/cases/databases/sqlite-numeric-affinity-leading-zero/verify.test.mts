import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("binding strings to NUMERIC can collapse distinct spellings", (context) => {
  const database = new DatabaseSync(":memory:");
  context.after(() => database.close());
  database.exec(
    readFileSync(new URL("./fixtures/setup.txt", import.meta.url), "utf8"),
  );
  const insert = database.prepare(
    "INSERT INTO imports (text_id, numeric_id) VALUES (?, ?)",
  );

  for (const code of input.codes) {
    insert.run(code, code);
  }
  const rows = database
    .prepare(
      `
    SELECT text_id, typeof(text_id) AS text_type, numeric_id, typeof(numeric_id) AS numeric_type
    FROM imports ORDER BY row_id
  `,
    )
    .all();
  assert.deepEqual(
    rows.map(({ text_id, text_type, numeric_id, numeric_type }) => [
      text_id,
      text_type,
      numeric_id,
      numeric_type,
    ]),
    expected,
  );
});

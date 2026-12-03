import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("only REPLACE cascades deletion of the invoice", () => {
  const schema = readFileSync(
    new URL("./fixtures/setup.txt", import.meta.url),
    "utf8",
  );
  const operations = [
    {
      sql: "INSERT OR REPLACE INTO accounts VALUES (?, ?)",
      result: expected.replace,
    },
    {
      sql: "INSERT INTO accounts VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name",
      result: expected.upsert,
    },
  ];

  for (const { sql, result } of operations) {
    const database = new DatabaseSync(":memory:", {
      enableForeignKeyConstraints: true,
    });
    try {
      database.exec(schema);
      database.prepare(sql).run(input.id, input.name);
      const name = database
        .prepare("SELECT name FROM accounts WHERE id = ?")
        .get(input.id)?.name;
      const invoices = database
        .prepare("SELECT id FROM invoices ORDER BY id")
        .all()
        .map(({ id }) => id);
      assert.deepEqual({ name, invoices }, result);
    } finally {
      database.close();
    }
  }
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("duplicate assigned values conflict while missing values coexist", (context) => {
  const database = new DatabaseSync(":memory:");
  context.after(() => database.close());
  database.exec(
    readFileSync(new URL("./fixtures/setup.txt", import.meta.url), "utf8"),
  );
  const insert = database.prepare(
    "INSERT INTO outgoing (remote_ref) VALUES (?)",
  );
  const [first, second, assigned, duplicate] = input.references;
  assert.ok(
    first !== undefined &&
      second !== undefined &&
      assigned !== undefined &&
      duplicate !== undefined,
  );
  insert.run(first);
  insert.run(second);
  insert.run(assigned);
  assert.throws(() => insert.run(duplicate), { errcode: expected.duplicate });
  const references = database
    .prepare("SELECT remote_ref FROM outgoing ORDER BY id")
    .all();
  assert.deepEqual(
    references.map(({ remote_ref }) => remote_ref),
    expected.stored,
  );
});

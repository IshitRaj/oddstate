import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };

test("one unknown hold suppresses unmatched rows only for NOT IN", (context) => {
  const database = new DatabaseSync(":memory:");
  context.after(() => database.close());
  const setup = readFileSync(
    new URL("./fixtures/setup.txt", import.meta.url),
    "utf8",
  );
  database.exec(setup);

  const notIn = database.prepare(
    "SELECT id FROM shipments WHERE id NOT IN (SELECT shipment_id FROM holds) ORDER BY id",
  );
  const notExists = database.prepare(
    "SELECT id FROM shipments WHERE NOT EXISTS (SELECT 1 FROM holds WHERE shipment_id = shipments.id) ORDER BY id",
  );

  assert.deepEqual(
    notIn.all().map(({ id }) => id),
    expected.notInWithNull,
  );
  assert.deepEqual(
    notExists.all().map(({ id }) => id),
    expected.notExistsWithNull,
  );

  database.exec("DELETE FROM holds WHERE shipment_id IS NULL");
  assert.deepEqual(
    notIn.all().map(({ id }) => id),
    expected.notInWithoutNull,
  );
});

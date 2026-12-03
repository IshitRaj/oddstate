import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };

test("ABORT rolls back one statement while the transaction stays active", (context) => {
  const database = new DatabaseSync(":memory:");
  context.after(() => database.close());
  const setup = readFileSync(
    new URL("./fixtures/setup.txt", import.meta.url),
    "utf8",
  );
  const batch = readFileSync(
    new URL("./fixtures/batch.txt", import.meta.url),
    "utf8",
  );
  database.exec(setup);
  const select = database.prepare("SELECT code FROM jobs ORDER BY id");

  database.exec("BEGIN; INSERT INTO jobs VALUES (2, 'prepared')");
  assert.throws(() => database.exec(batch), { errcode: 2067 });
  assert.deepEqual(
    select.all().map(({ code }) => code),
    expected.afterFailure,
  );

  database.exec("ROLLBACK");
  assert.deepEqual(
    select.all().map(({ code }) => code),
    expected.persisted,
  );
});

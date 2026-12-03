import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("two connections to one file can enforce the same foreign key differently", (context) => {
  const directory = mkdtempSync(join(tmpdir(), "oddstate-sqlite-"));
  context.after(() => rmSync(directory, { recursive: true, force: true }));
  const path = join(directory, "invoices.sqlite");
  const setup = readFileSync(
    new URL("./fixtures/setup.txt", import.meta.url),
    "utf8",
  );
  const insert = "INSERT INTO invoices (id, customer_id) VALUES (?, ?)";

  const checked = new DatabaseSync(path, { enableForeignKeyConstraints: true });
  try {
    checked.exec(setup);
    const unchecked = new DatabaseSync(path, {
      enableForeignKeyConstraints: false,
    });
    try {
      assert.equal(
        checked.prepare("PRAGMA foreign_keys").get()?.foreign_keys,
        expected.checked,
      );
      assert.equal(
        unchecked.prepare("PRAGMA foreign_keys").get()?.foreign_keys,
        expected.unchecked,
      );
      assert.deepEqual(checked.prepare("PRAGMA foreign_key_check").all(), []);
      assert.throws(
        () =>
          checked.prepare(insert).run(input.invoiceId, input.missingCustomerId),
        {
          errcode: expected.errorCode,
        },
      );

      const result = unchecked
        .prepare(insert)
        .run(input.invoiceId, input.missingCustomerId);
      assert.equal(result.changes, 1);
      const violations = checked.prepare("PRAGMA foreign_key_check").all();
      assert.deepEqual(
        violations.map((violation) => ({ ...violation })),
        expected.violations,
      );
    } finally {
      unchecked.close();
    }
  } finally {
    checked.close();
  }
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { parse } from "csv-parse/sync";

import expected from "./fixtures/expected.json" with { type: "json" };

test("duplicate headers only preserve both values with grouping enabled", () => {
  const csv = readFileSync(
    new URL("./fixtures/contacts.txt", import.meta.url),
    "utf8",
  );
  assert.deepEqual(parse(csv, { columns: true }), expected.defaultRows);
  assert.deepEqual(
    parse(csv, { columns: true, group_columns_by_name: true }),
    expected.groupedRows,
  );
});

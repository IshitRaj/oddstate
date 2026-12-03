import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { parse } from "csv-parse/sync";

import expected from "./fixtures/expected.json" with { type: "json" };

test("lenient object mapping cannot preserve surplus fields", () => {
  const text = readFileSync(
    new URL("./fixtures/deliveries.txt", import.meta.url),
    "utf8",
  );

  assert.throws(() => parse(text, { columns: true }), {
    code: expected.strictError,
  });
  assert.deepEqual(
    parse(text, { columns: true, relax_column_count: true }),
    expected.records,
  );
  assert.deepEqual(parse(text, { relax_column_count: true }), expected.rawRows);
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { parse } from "csv-parse/sync";

import expected from "./fixtures/expected.json" with { type: "json" };

test("a quoted CRLF stays inside one delivery note", () => {
  const inputFile = new URL("./fixtures/deliveries.txt", import.meta.url);
  const csv = readFileSync(inputFile, "utf8");

  const physicalLines = csv.split("\r\n").filter((line) => line.length > 0);
  assert.equal(physicalLines.length, 4);

  const records = parse(csv, { columns: true, record_delimiter: "\r\n" });
  assert.deepEqual(records, expected);
});

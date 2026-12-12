import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);

function codeBlocks(file: string, language: string): string[] {
  const markdown = readFileSync(new URL(file, root), "utf8");
  const fences = /```(\w+)\n([\s\S]*?)\n```/g;
  return Array.from(markdown.matchAll(fences))
    .filter((match) => match[1] === language)
    .map((match) => match[2] ?? "");
}

function runExample(source: string, timeZone = "Etc/UTC"): string {
  const result = spawnSync(
    process.execPath,
    ["--input-type=module", "--eval", source],
    {
      cwd: fileURLToPath(root),
      env: { ...process.env, TZ: timeZone },
      encoding: "utf8",
      timeout: 10_000,
    },
  );
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
  return result.stdout.replaceAll("\r\n", "\n");
}

// Run the displayed code itself, with independent expected results. A copied
// example must keep working when its surrounding explanation is edited.
const examples = [
  {
    file: "corpus/cases/dates-and-times/date-only-utc/README.md",
    timeZone: "America/Los_Angeles",
    outputs: [
      "2024-01-15T00:00:00.000Z\n14\n2024-01-15T08:00:00.000Z\n",
      "15 January 2024\n",
    ],
  },
  {
    file: "corpus/cases/web-platform/fetch-http-error/README.md",
    outputs: [
      "404 false\nProduct not found\nTypeError\n",
      "null\n42\nProduct request failed: HTTP 503\nSyntaxError\n",
    ],
  },
  {
    file: "corpus/cases/text-and-encoding/emoji-grapheme-length/README.md",
    outputs: ["7\n4\n15\nfalse\n", "1\n👩🏽‍💻\n\n"],
  },
  {
    file: "corpus/cases/web-platform/response-json-no-content/README.md",
    outputs: [
      "true true\nSyntaxError\nnull\n",
      "undefined\nnull\ntrue\nSyntaxError\nRequest failed: HTTP 503\n",
    ],
  },
  {
    file: "corpus/cases/data-formats/json-integer-precision/README.md",
    outputs: [
      "true\nfalse\n9007199254740992\n9007199254740992\n",
      '9007199254740993\nstring\n9007199254740993\n{"id":"9007199254740993"}\n',
      "9007199254740993\n",
    ],
  },
  {
    file: "docs/dates-and-time-zones.md",
    outputs: [
      "America/Los_Angeles 14 January 2024\nAsia/Kolkata 15 January 2024\n",
      "13:00\n12:00\n23\n",
      "2024-01-01T00:00:00Z, 2024-01-01T00:30:00+01:00\n2024-01-01T00:30:00+01:00, 2024-01-01T00:00:00Z\n",
    ],
  },
];

for (const example of examples) {
  test(`displayed JavaScript examples: ${example.file}`, () => {
    const blocks = codeBlocks(example.file, "js");
    assert.equal(blocks.length, example.outputs.length);
    for (const [index, source] of blocks.entries()) {
      assert.equal(
        runExample(source, example.timeZone),
        example.outputs[index],
      );
    }
  });
}

test("the date-only formatting adapter preserves the day in different host zones", () => {
  const blocks = codeBlocks(
    "corpus/cases/dates-and-times/date-only-utc/README.md",
    "js",
  );
  const formatter = blocks[1];
  assert.ok(formatter);
  for (const zone of ["Etc/UTC", "Asia/Kolkata", "America/Los_Angeles"]) {
    assert.equal(runExample(formatter, zone), "15 January 2024\n");
  }
});

test("displayed SQL queries preserve the chosen treatment of unknown holds", (context) => {
  const blocks = codeBlocks(
    "corpus/cases/databases/sqlite-not-in-null/README.md",
    "sql",
  );
  assert.equal(blocks.length, 4);
  const [setupAndQuery, truthQuery, notExists, filteredNotIn] = blocks;
  assert.ok(setupAndQuery && truthQuery && notExists && filteredNotIn);
  const queryStart = setupAndQuery.indexOf("\nSELECT ");
  assert.ok(queryStart > 0);
  const database = new DatabaseSync(":memory:");
  context.after(() => database.close());
  database.exec(setupAndQuery.slice(0, queryStart));

  const rows = (sql: string) =>
    database
      .prepare(sql)
      .all()
      .map((row) => ({ ...row }));
  assert.deepEqual(rows(setupAndQuery.slice(queryStart)), []);
  assert.deepEqual(rows(truthQuery), [
    { known_difference: 1, unknown_difference: null, excluded: null },
  ]);
  assert.deepEqual(rows(notExists), [{ id: 102 }]);
  assert.deepEqual(rows(filteredNotIn), [{ id: 102 }]);

  // The caveat matters: the two policies differ for a nullable left-hand key.
  database.exec(
    "CREATE TABLE candidates (id INTEGER); INSERT INTO candidates VALUES (NULL), (101), (102)",
  );
  assert.deepEqual(
    rows(notExists.replace("FROM shipments", "FROM candidates")),
    [{ id: null }, { id: 102 }],
  );
  assert.deepEqual(
    rows(filteredNotIn.replace("FROM shipments", "FROM candidates")),
    [{ id: 102 }],
  );
  assert.deepEqual(
    rows(
      "SELECT NULL NOT IN (SELECT shipment_id FROM holds WHERE 0) AS result",
    ),
    [{ result: 1 }],
  );
});

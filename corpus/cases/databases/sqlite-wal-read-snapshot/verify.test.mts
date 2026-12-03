import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("commits become visible to the reader after its WAL snapshot ends", (context) => {
  const directory = mkdtempSync(join(tmpdir(), "oddstate-wal-"));
  context.after(() => rmSync(directory, { recursive: true, force: true }));
  const path = join(directory, "queue.sqlite");
  const writer = new DatabaseSync(path);

  try {
    writer.exec(
      readFileSync(new URL("./fixtures/setup.txt", import.meta.url), "utf8"),
    );
    assert.equal(
      writer.prepare("PRAGMA journal_mode").get()?.journal_mode,
      "wal",
    );
    const reader = new DatabaseSync(path);
    try {
      reader.exec("BEGIN");
      const state = reader.prepare("SELECT state FROM jobs WHERE id = 1");
      assert.equal(state.get()?.state, expected[0]);
      writer
        .prepare("UPDATE jobs SET state = ? WHERE id = 1")
        .run(input.newState);
      assert.equal(state.get()?.state, expected[1]);
      reader.exec("COMMIT");
      assert.equal(state.get()?.state, expected[2]);
    } finally {
      reader.close();
    }
  } finally {
    writer.close();
  }
});

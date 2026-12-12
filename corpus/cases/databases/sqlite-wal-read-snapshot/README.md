# A SQLite WAL reader can keep seeing old data after a writer commits

In SQLite WAL mode, a reader can still see `queued` after another connection
commits `completed`. Repeating the query inside the same read transaction keeps
the same view of the data.

## Two reads, one snapshot

WAL stands for write-ahead logging. SQLite can record a writer's changes in a
separate log while a reader keeps a consistent snapshot, a view of the database
at one point in time. Here the first read after `BEGIN` establishes that view. A
refresh button that repeats the query in the open transaction will keep showing
the old job status.

Run `node example.mjs` with Node.js 24+ on a local filesystem that supports WAL.
Two connections share a file in a new temporary directory.

```js
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "jobs-"));
const file = join(dir, "queue.db");
const writer = new DatabaseSync(file);
let reader;
try {
  const mode = writer.prepare("PRAGMA journal_mode = WAL").get();
  if (mode.journal_mode !== "wal") {
    throw new Error("WAL mode unavailable");
  }
  writer.exec("CREATE TABLE jobs(state TEXT)");
  writer.exec("INSERT INTO jobs VALUES ('queued')");
  reader = new DatabaseSync(file);
  const job = reader.prepare("SELECT state FROM jobs");
  reader.exec("BEGIN");
  console.log(job.get().state); // queued
  writer.exec("UPDATE jobs SET state = 'completed'");
  console.log(job.get().state); // queued
  reader.exec("COMMIT");
  console.log(job.get().state); // completed
} finally {
  reader?.close();
  writer.close();
  rmSync(dir, { recursive: true, force: true });
}
```

## Choose when to start a fresh read

The writer has no explicit transaction here, so its update commits when the
statement finishes. Ending the reader's transaction lets its next query see that
commit. For polling, finish each read before starting the next refresh.

A report spanning several tables may need the older view so the totals agree
with the detail rows. Keep those reads together. For stale values on the writing
connection itself, check
[what RETURNING includes after a trigger](https://oddstate.dev/cases/sqlite-returning-before-after-trigger).

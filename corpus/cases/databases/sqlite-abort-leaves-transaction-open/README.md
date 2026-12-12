# Why a failed SQLite insert can leave a transaction open

When an `INSERT` breaks a `UNIQUE` rule, SQLite normally undoes that entire
statement. A previous `INSERT` in the same transaction can still be committed.

## Which jobs survived the failed import?

An importer records `prepared` in one statement, then tries to insert two jobs
in another. `BEGIN` groups those statements into a transaction. `COMMIT` saves
the group and `ROLLBACK` discards it. What happens if the last job repeats the
code `prepared`?

Save as `example.mjs` and run `node example.mjs` on Node.js 24+. The database
lives only in memory.

```js
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE jobs(code TEXT UNIQUE)");
const jobs = db.prepare("SELECT code FROM jobs");

db.exec("BEGIN");
try {
  db.exec("INSERT INTO jobs VALUES ('prepared')");
  db.exec("INSERT INTO jobs VALUES ('batch-first'), ('prepared')");
  db.exec("COMMIT");
} catch (error) {
  console.log(error.errcode); // 2067
  const remaining = jobs.all().map((row) => row.code);
  console.log(remaining.join(",")); // prepared
  if (db.isTransaction) {
    db.exec("ROLLBACK");
  }
}
console.log(jobs.all().length); // 0
db.close();
```

## One statement or the whole transaction?

Code `2067` means the second insert tried to store a duplicate. Under the
default `ABORT` policy both rows in that statement disappear, including
`batch-first`. The first statement is still part of the open transaction. Only
the explicit rollback removes `prepared` too.

For an all-or-nothing import, roll back the open transaction and report the
failure to the caller. Other errors or conflict policies can already have ended
it. If preparation should survive, give it a deliberate commit of its own.
[Replacing a conflicting row](https://oddstate.dev/cases/sqlite-replace-cascades-delete)
has different consequences for linked records.

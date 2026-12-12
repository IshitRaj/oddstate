# SQLite UNIQUE allows multiple NULL values

SQLite allows more than one `NULL` in a column with a `UNIQUE` constraint. Once
two rows try to store the same actual reference, the second write fails.

## Two jobs waiting for a receipt

A queue might create a job before the remote service assigns a reference. Both
waiting jobs start with `NULL`, meaning the reference is missing. A uniqueness
check should catch a repeated receipt. Can it also prevent two pending jobs?

Run `node example.mjs` with Node.js 24+. The database is temporary and in
memory.

```js
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE jobs(remote_ref TEXT UNIQUE)");
const add = db.prepare("INSERT INTO jobs VALUES (?)");
add.run(null);
add.run(null);
add.run("msg-12");
try {
  add.run("msg-12");
} catch (error) {
  console.log(error.errcode); // 2067
}
const counts = db.prepare(
  "SELECT COUNT(*) AS n FROM jobs WHERE remote_ref IS NULL",
);
console.log(counts.get().n); // 2
db.close();
```

## Give each job the right identity

SQLite treats the two `NULL` values as distinct for this rule. Code `2067`
reports the duplicate `msg-12`. Both pending jobs survive. Two empty strings
would be equal, so using an empty string as a placeholder changes the outcome.

Use `TEXT NOT NULL UNIQUE` if a reference must exist from the start. If it
arrives later, keep it optional and give each job a unique local ID. Reuse that
ID on retries. When looking for jobs without a matching receipt, remember that
[NULL also affects NOT IN queries](https://oddstate.dev/cases/sqlite-not-in-null).

# SQLite INSERT OR REPLACE can delete dependent rows

SQLite's `INSERT OR REPLACE` can delete an invoice while leaving its account ID
in place. On a primary key conflict SQLite deletes the old account, then inserts
the replacement.

## Renaming an account with an invoice

Suppose account 7 has invoice 51. A rule called `ON DELETE CASCADE` tells SQLite
to delete an account's invoices when the account disappears. Does changing the
name count as a deletion?

Run the statements in order in a fresh `sqlite3 :memory:` session with foreign
key support and UPSERT (SQLite 3.24 or later). The rollback restores the
starting rows before the second approach.

```sql
PRAGMA foreign_keys = ON;
CREATE TABLE accounts(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE invoices(
  id INTEGER PRIMARY KEY,
  account INTEGER REFERENCES accounts(id) ON DELETE CASCADE
);
INSERT INTO accounts VALUES (7, 'Old');
INSERT INTO invoices VALUES (51, 7);

BEGIN;
INSERT OR REPLACE INTO accounts VALUES (7, 'New');
SELECT name, (SELECT COUNT(*) FROM invoices) AS invoices FROM accounts;
ROLLBACK;

INSERT INTO accounts VALUES (7, 'New')
ON CONFLICT(id) DO UPDATE SET name = excluded.name;
SELECT name, (SELECT COUNT(*) FROM invoices) AS invoices FROM accounts;
```

Both queries show `New`. The first shows zero invoices. The second shows one.

## Update the existing row

The first deletion triggers the cascade. Inserting a new row with the same ID
cannot bring invoice 51 back. The second approach uses an UPSERT. If the ID
already exists, SQLite updates the row in place. `excluded.name` is the incoming
name.

If the account must already exist, a plain `UPDATE` may express that more
clearly. Check dependent rows in tests and
[enable foreign keys on each connection](https://oddstate.dev/cases/sqlite-foreign-keys-per-connection)
so those tests exercise the same rules as the writer.

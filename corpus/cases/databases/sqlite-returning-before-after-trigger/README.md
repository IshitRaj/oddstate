# Why SQLite RETURNING can show an old revision

SQLite can return revision `1` from `UPDATE ... RETURNING` even when a
subsequent read shows revision `2`. The returned values exclude edits made by an
`AFTER` trigger.

## Which revision should the editor save?

Suppose a document editor sends its last known revision with each save. If it
caches the value from `RETURNING`, its very next edit can appear out of date.

A trigger is SQL that runs automatically when a matching operation occurs. Run
the script in `sqlite3 :memory:` with SQLite 3.35 or later for `RETURNING`
support.

```sql
CREATE TABLE docs(id INTEGER PRIMARY KEY, title TEXT, revision INTEGER);
INSERT INTO docs VALUES (1, 'Draft', 1);
CREATE TRIGGER bump AFTER UPDATE OF title ON docs
BEGIN
  UPDATE docs SET revision = revision + 1 WHERE id = NEW.id;
END;

BEGIN;
UPDATE docs SET title = 'Final' WHERE id = 1
RETURNING title, revision;
SELECT title, revision FROM docs WHERE id = 1;
COMMIT;
```

The update reports `Final, 1`. The select reads `Final, 2`. The outer statement
changed only the title. The trigger uses `NEW.id` to find that same row and
increment its revision. The trigger runs when the `SET` clause assigns `title`,
even if the title stays the same. Updating only `revision` does not run it again.

## Read the revision before committing

Finish the statement, then read the row by ID on the same connection. Keeping
both operations in one write transaction prevents another writer from slipping
in a change between them. Wait for a successful commit before reporting success.

If the application owns the revision calculation, it could increment the
revision in the original statement instead of using a trigger. A
[separate reader with an older snapshot](https://oddstate.dev/cases/sqlite-wal-read-snapshot)
can still see the previous title.

# SQLite INSERT OR REPLACE can delete dependent rows

Replacing account `7` can also delete invoice `51`. On a primary key conflict,
SQLite’s `INSERT OR REPLACE` deletes the conflicting row and then inserts the
replacement. The deletion can trigger `ON DELETE CASCADE`.

## Observed behaviour

Both statements changed account `7` to the new name. Starting from the same
rows each time, the invoice table ended up with different contents.

- `INSERT OR REPLACE`: invoice `51` was gone.
- `ON CONFLICT(id) DO UPDATE`: invoice `51` still pointed to account `7`.

## Application considerations

Choose an update-style UPSERT when related rows must survive. Include dependants
in a regression fixture so tests observe more than the replacement account.

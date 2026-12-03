# SQLite INSERT OR REPLACE can delete dependent rows

Replacing account `7` can also delete invoice `51`. On a primary key conflict,
SQLite’s `INSERT OR REPLACE` deletes the conflicting row and then inserts the
replacement. The deletion can trigger `ON DELETE CASCADE`.

## Observed behaviour

Starting each operation from the same schema and rows, both statements changed
the account name. `INSERT OR REPLACE` removed its invoice.
`ON CONFLICT(id) DO UPDATE` changed the account in place and kept the invoice.

## Application considerations

Choose an update-style UPSERT when related rows must survive. Include dependants
in a regression fixture so tests observe more than the replacement account.

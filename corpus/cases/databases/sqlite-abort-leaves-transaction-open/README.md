# A SQLite constraint error can leave earlier transaction writes in place

A two-row insert can fail inside a SQLite transaction after a previous insert
succeeded. The default `ABORT` policy undoes the failing statement, including
its earlier rows. The transaction stays open and prior statements remain part of
it.

## Observed behaviour

The insert of `prepared` survived a later unique constraint error.
`batch-first`, from the failing statement, disappeared. An explicit `ROLLBACK`
then removed `prepared`.

## Application considerations

On any failed step in an all-or-nothing import, explicitly roll back the
transaction. For recovery that keeps previous work, make the transaction
boundaries deliberate.

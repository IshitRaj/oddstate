# SQLite UNIQUE allows multiple NULL values

An outgoing queue can store multiple jobs with a NULL `remote_ref` under a
`UNIQUE` constraint. SQLite treats NULLs as distinct for this constraint.
Assigning the same concrete reference to two rows still raises a uniqueness
error.

## Observed behaviour

Two NULL inserts and the first `msg-12` insert succeeded. The second `msg-12`
produced the SQLite unique constraint error. Both pending rows remained in the
table.

## Application considerations

Use `NOT NULL` as well when every row must carry a unique value. If pending jobs
may lack an assigned reference, SQLite’s default uniqueness semantics can
support that lifecycle.

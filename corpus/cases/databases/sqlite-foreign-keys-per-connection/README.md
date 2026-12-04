# SQLite foreign key enforcement belongs to each connection

Two connections can open the same SQLite file and disagree about whether
an invoice may refer to a missing customer. SQLite applies foreign key
enforcement per connection. A foreign key declaration lives in the shared
schema, but enforcement settings belong to the writer.

## Observed behaviour

With enforcement enabled, Node’s SQLite connection rejected an insert
for customer `404` with the SQLite foreign key constraint error.
The second connection, opened with enforcement disabled, accepted the
same insert. The first connection then reported the orphan using
`PRAGMA foreign_key_check`.

## Application considerations

Set or confirm foreign key enforcement on every connection used by the
application, including each member of a connection pool and any separate import
tools. Configure it when opening the connection. SQLite ignores changes to
`PRAGMA foreign_keys` inside a transaction. Enabling the setting leaves existing
rows in place. Use `foreign_key_check` when you
need to detect violations already written to a database.

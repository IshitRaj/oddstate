# A SQLite WAL reader can keep seeing old data after a writer commits

A SQLite connection in a read transaction can still see `queued` after another
connection commits `completed` for the same job. WAL mode lets the writer commit
while the reader’s snapshot stays stable.

## Observed behaviour

The reader established its snapshot with a select, then read the old value again
after a separate connection committed. Ending the read transaction let its next
select see the new value.

## Application considerations

End a long-lived read transaction before a refresh that needs current data.
Keeping the transaction open is useful for a report that must read several
tables consistently.

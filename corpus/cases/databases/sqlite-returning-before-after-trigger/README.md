# SQLite RETURNING reports values before AFTER triggers change them

An `UPDATE … RETURNING revision` can return `1` while the row ends the statement
at revision `2`. SQLite’s RETURNING clause reports values seen by the top-level
statement. An `AFTER` trigger can subsequently modify the row.

## Observed behaviour

The update returned the edited title with the original revision. Selecting the
same row afterwards showed the edited title and incremented revision.

## Application considerations

If a response needs final values affected by triggers, re-read the row after the
statement. Use the same transaction when another writer must be prevented from
changing the row before the read.

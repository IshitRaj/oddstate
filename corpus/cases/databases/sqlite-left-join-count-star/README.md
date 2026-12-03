# COUNT(*) after a LEFT JOIN counts unmatched parent rows

A project with no issues can show a count of one after a `LEFT JOIN`. SQLite
emits a row containing the project and NULL child columns. `COUNT(*)` counts
that row, while `COUNT(issues.id)` excludes its NULL child ID.

## Observed behaviour

The populated project produced two for both counts. The empty project produced
one joined row and zero issue IDs.

## Application considerations

Use a non-nullable child column for a count of matching children. Keep an empty
parent in dashboard and report fixtures.

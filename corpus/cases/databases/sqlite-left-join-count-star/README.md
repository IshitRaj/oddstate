# COUNT(*) after a LEFT JOIN counts unmatched parent rows

A project with no issues can show a count of one after a `LEFT JOIN`. SQLite
emits a row containing the project and NULL child columns. `COUNT(*)` counts
that row, while `COUNT(issues.id)` excludes its NULL child ID.

## Observed behaviour

The populated project produced two for both counts. The empty project produced
one joined row and zero issue IDs.

## Application considerations

Use a child column that is always non-NULL in real child rows, such as the
issue ID in this schema. If your issue table also has a nullable
`closed_at` column, `COUNT(issues.closed_at)` would skip open issues.
Keep a project with no issues in report tests.

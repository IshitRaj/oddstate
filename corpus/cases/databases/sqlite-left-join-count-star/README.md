# Why COUNT(*) can show one issue for an empty project

A project with no issues can show a count of one after a `LEFT JOIN`. `COUNT(*)`
counts every result row. `COUNT(issues.id)` counts only rows with an issue ID.

## How does an empty project get a row?

A dashboard should include new projects even before anyone reports a bug. A left
join keeps every project on the left. When it finds no match on the right, it
fills the issue fields with `NULL`.

Run this in a fresh SQLite session with `sqlite3 :memory:`. The two named lists
inside `WITH` stand in for tables.

```sql
WITH projects(id) AS (VALUES (1), (2)),
     issues(id, project, closed_at) AS (
       VALUES (11, 1, 'Monday'), (12, 1, NULL)
     )
SELECT projects.id,
       COUNT(*) AS joined_rows,
       COUNT(issues.id) AS issue_count,
       COUNT(issues.closed_at) AS closed_count
FROM projects
LEFT JOIN issues ON issues.project = projects.id
GROUP BY projects.id
ORDER BY projects.id;
```

Project 1 gives two joined rows, two issues and one closed issue. Project 2
gives one joined row, zero issues and zero closed issues. The row for project 2
exists to keep the project visible.

## Count a required field on the matching side

Choose an issue ID guaranteed to be present on every real issue. Counting
`closed_at` instead skips open issues as well as missing ones. Counting the
project ID still includes the unmatched row.

If you need a sum beside that count, check
[what SUM returns with no amounts](https://oddstate.dev/cases/sqlite-sum-empty-is-null).
A count of zero and a missing total need different handling.

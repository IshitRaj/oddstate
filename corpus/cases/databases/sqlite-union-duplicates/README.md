# Why SQLite UNION removes a sale that UNION ALL keeps

Two shops each report a sale of 15. Combine just the amounts with `UNION` and
the total comes back as 15. The query has lost the distinction between the
sales.

Run this query in an empty SQLite database. The test uses Node.js 24 or later
with `node:sqlite`.

```sql
SELECT (SELECT sum(amount) FROM
          (SELECT 15 AS amount UNION SELECT 15)) AS distinct_total,
       (SELECT sum(amount) FROM
          (SELECT 15 AS amount UNION ALL SELECT 15)) AS event_total;
```

## What makes a row unique?

The first sum is 15 and the second is 30. SQLite compares the columns returned
by each SELECT. Here there is only one column and its value is identical in both
rows. `UNION ALL` keeps both occurrences.

Use `UNION ALL` when each input row represents an event you want to count. If
the feeds can overlap, carry a stable sale ID and check for repeated IDs before
adding the amounts. Equal prices alone tell you nothing about identity.

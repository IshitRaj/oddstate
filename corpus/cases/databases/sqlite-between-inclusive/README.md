# Why SQLite BETWEEN counts midnight twice

An order placed at exactly midnight belongs to both days if each report uses
`BETWEEN` with the next midnight as its end. The two daily totals can add up to
more than the weekly total.

Run this query in an empty SQLite database. The test uses Node.js 24 or later
with `node:sqlite`.

```sql
WITH orders(t) AS (VALUES ('2024-06-02T00:00:00Z'))
SELECT t BETWEEN '2024-06-01T00:00:00Z' AND '2024-06-02T00:00:00Z' AS day_one,
       t BETWEEN '2024-06-02T00:00:00Z' AND '2024-06-03T00:00:00Z' AS day_two,
       t >= '2024-06-01T00:00:00Z' AND t < '2024-06-02T00:00:00Z' AS only_first
FROM orders;
```

## Give the boundary to one day

The first two columns both return 1. SQLite includes a value equal to either
end. The third column returns 0 because it stops just before the second day
begins.

Use the third test for each day, moving both bounds forward together. This works
for the fixed-width UTC strings here.
[Mixed time offsets can break text ordering](https://oddstate.dev/cases/rfc3339-sort-different-offsets),
so convert those to a common time scale before comparing them.

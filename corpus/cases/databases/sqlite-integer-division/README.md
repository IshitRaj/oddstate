# Why SQLite returns 0 for 3 divided by 4

Three of four tasks are done. A progress bar that reads `3 / 4` from SQLite
shows no progress at all. The division has already dropped the fraction by the
time the app sees it.

Run this query in an empty SQLite database. The test uses Node.js 24 or later
with `node:sqlite`.

```sql
SELECT 3 / 4 AS whole,
       CAST(3 / 4 AS REAL) AS late,
       CAST(3 AS REAL) / 4 AS rate;
```

## When to convert the count

The columns return 0, 0.0 and 0.75. SQLite divides two integers by keeping the
part towards zero. Casting the result turns that zero into a floating-point
zero. It cannot bring back the missing digits.

For a completion rate, convert the numerator first. Also decide what to display
when there are no tasks. Division by zero returns NULL in SQLite, and an empty
list might deserve a different label from 0% complete.

# SQLite SUM returns NULL for empty or all-NULL input

SQLite's `SUM(cents)` returns `NULL` when it has no non-NULL amounts to add.
That differs from a real zero, such as a payment cancelled out by a refund.

## Did the amounts cancel out or never arrive?

A payments report can show settled charges, pending charges and days with no
activity. In `sqlite3 :memory:`, run the query below. `UNION ALL` puts the
results of the three filters in a single report, one row per filter.

```sql
WITH payments(state, cents) AS (
  VALUES ('settled', 500), ('settled', -500), ('pending', NULL)
)
SELECT 'settled', COUNT(*), COUNT(cents), SUM(cents), TOTAL(cents)
FROM payments WHERE state = 'settled'
UNION ALL
SELECT 'pending', COUNT(*), COUNT(cents), SUM(cents), TOTAL(cents)
FROM payments WHERE state = 'pending'
UNION ALL
SELECT 'missing', COUNT(*), COUNT(cents), SUM(cents), TOTAL(cents)
FROM payments WHERE state = 'missing';
```

- Settled has two rows and two amounts. The sum is zero.
- Pending has one row but no known amount. The sum is `NULL`.
- Missing has no rows. Its sum is also `NULL`.

`TOTAL` returns floating-point `0.0` in all three cases. It cannot tell a known
zero from missing data by itself.

## When the display needs a number

`COALESCE` takes the first non-NULL argument. Run this separate query to try a
zero fallback and a misleading text input.

```sql
SELECT COALESCE(SUM(NULL), 0), SUM('unknown');
```

The first result is the integer `0`. The second is the floating-point value
`0.0`. SQLite includes the text in the sum but treats it as zero. That can hide
a bad import. Validate amounts before adding them. Keep
[the row count and the count of known values](https://oddstate.dev/cases/sqlite-left-join-count-star)
if a report must explain why it displays zero.

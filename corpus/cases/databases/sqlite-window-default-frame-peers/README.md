# Why two SQLite rows can show the same running total

SQLite's default running sum includes every row tied on the current sort key.
Two payments at time `200` therefore both show `35`, even though one comes first
on screen.

## Why the balance skips 30

A statement lists payments of 10, 20 and 5 cents. A window function calculates a
value for each line while keeping all three lines visible. Its frame is the set
of rows included in that calculation.

Run this in `sqlite3 :memory:` using SQLite 3.25 or later for window functions.

```sql
WITH payments(id, recorded, cents) AS (
  VALUES (1, 100, 10), (2, 200, 20), (3, 200, 5)
)
SELECT id, SUM(cents) OVER (ORDER BY recorded) AS by_time,
       SUM(cents) OVER (
         ORDER BY recorded, id
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS by_line
FROM payments
ORDER BY recorded, id;
```

`by_time` gives `10, 35, 35`. Its default `RANGE` frame starts at the beginning
and includes every row through the current time. Rows with equal ordering values
are called peers. At time 200 the frame already includes both peers.

## Give tied payments a deliberate order

`by_line` gives `10, 30, 35`. `ROWS` counts through the current row. The ID
decides which tied payment comes first. The final `ORDER BY` arranges the
output, while the order inside `OVER` controls the calculation.

If payment IDs can arrive out of order, use the order in which the bank posted
the payments to break ties. Keep the shared total when the question is “what was
the balance at this time?” Also decide
[how to handle missing amounts in a sum](https://oddstate.dev/cases/sqlite-sum-empty-is-null).

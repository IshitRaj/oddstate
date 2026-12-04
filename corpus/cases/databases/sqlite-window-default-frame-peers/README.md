# SQLite’s default window frame groups rows with equal sort keys

Two payments with timestamp `200` can show the same running total in
`SUM(cents) OVER (ORDER BY recorded)`. SQLite’s default `RANGE` frame runs from the start through the current sort key. All rows tied on that key
are peers, so both payments are already part of the total for the first one.

## Observed behaviour

The default totals were `10, 35, 35`. Ordering by timestamp and payment ID with
a row-based frame gave `10, 30, 35`.

```sql
SUM(cents) OVER (
  ORDER BY recorded, id
  ROWS BETWEEN UNBOUNDED PRECEDING
           AND CURRENT ROW
)
```

## Application considerations

Specify `ROWS` with a stable tie-break for line-by-line balances. The default
frame is useful when every row at one timestamp should show a shared total.

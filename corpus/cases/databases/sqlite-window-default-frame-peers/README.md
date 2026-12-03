# SQLite’s default window frame groups rows with equal sort keys

Two payments with timestamp `200` can show the same running total in
`SUM(cents) OVER (ORDER BY recorded)`. SQLite’s default `RANGE` frame includes
every peer with the current sort key.

## Observed behaviour

The first timestamp-200 row’s default total already included the second payment
at that timestamp. An explicit `ROWS` frame and a unique secondary key increased
the balance once per payment.

## Application considerations

Specify `ROWS` with a stable tie-break for line-by-line balances. The default
frame is useful when every row at one timestamp should show a shared total.

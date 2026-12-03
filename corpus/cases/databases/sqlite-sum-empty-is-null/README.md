# SQLite SUM returns NULL when a group has no numeric values

A charge and its matching refund have a sum of zero. A pending payment with NULL
cents has no amount to sum. SQLite’s `SUM()` preserves this distinction, and
`TOTAL()` maps the empty or all-NULL aggregate to zero.

## Observed behaviour

The settled payments returned zero from both aggregates. The pending filter and
a filter with no rows returned NULL from `SUM()` and zero from `TOTAL()`.

## Application considerations

Decide whether a financial report should display zero or missing data. A count
of non-null values can preserve the distinction even when display logic
substitutes zero.

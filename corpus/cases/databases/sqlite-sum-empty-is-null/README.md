# SQLite SUM returns NULL for empty or all-NULL input

A charge and its matching refund add up to zero. A pending payment with NULL
cents has no amount to sum. SQLite’s `SUM()` skips NULL inputs and returns
NULL when there are no non-NULL inputs. `TOTAL()` returns `0.0` for that
same empty or all-NULL input.

## Observed behaviour

The settled payments returned zero from both aggregates. The pending filter and
a filter with no rows returned NULL from `SUM()` and zero from `TOTAL()`.

## Application considerations

In a report, `COALESCE(SUM(cents), 0)` makes both situations display as zero.
Include `COUNT(cents)` if readers still need to tell an actual zero balance
from an unreported amount.

A group with no numeric values can still contain non-NULL text.
For example, SQLite returns `0.0` for `SUM('unknown')`. Validate imported
amounts before summing them.

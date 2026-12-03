# Date.setUTCMonth() can skip February

Calling `setUTCMonth(1)` on 31 January 2023 moves the date to 3 March. February
has index `1`. With the day argument omitted, ECMAScript uses the original day
of the month, so day 31 of February rolls over into the following month.

## Observed behaviour

Node produced 3 March in 2023 and 2 March in leap year 2024. Passing
`setUTCMonth(1, 1)` selected 1 February in both years. The fixture uses UTC
throughout so local time-zone changes do not enter the calculation.

## Application considerations

For monthly billing or renewals, define what should happen when the target
month is shorter. If the policy is to use the last day of that month, calculate
that day explicitly. For a recurring renewal, keep the original preferred day
so subsequent months can use it when available.

# Date picks the earlier instant when a local time occurs twice

In New York, `2024-11-03T01:30:00` could mean `05:30Z` or `06:30Z`. At the end
of daylight saving time, the clock moved back and passed through `01:30` twice.
An offsetless ECMAScript `Date` chooses the earlier instant when the local time
is ambiguous.

## Observed behaviour

With `America/New_York` selected, Node parsed the offsetless timestamp as
`2024-11-03T05:30:00.000Z`, the same instant as the version with `-04:00`. The
`-05:00` version was one elapsed hour later. Both instants had local clock
fields of `01:30`.

## Application considerations

If a booking can fall within the repeated hour, decide how to ask the user which
occurrence they mean. Once resolved, store the instant or the full local
timestamp with its offset. Keep the named time zone if display depends on it. A
cron-style scheduler also needs a policy for whether a job runs once or twice
during the DST fall-back.

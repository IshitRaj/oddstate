# Intl.DateTimeFormat can display 00:30 as 24:30

The instant `2024-01-01T00:30:00Z` can display with an hour field of `24`.
ECMA-402’s `h24` cycle numbers hours from 1 through 24. Its `h23` cycle uses 0
through 23.

## Observed behaviour

For `00:30` UTC, the `h23` formatter produced hour `00` and the `h24`
formatter produced hour `24`. Both produced hour `12` for `12:30` UTC. The test
reads the hour and minute fields with `formatToParts()`, independent of the
locale’s punctuation.

## Application considerations

Set `hourCycle: "h23"` when a 24-hour display contract expects `00` at midnight.
Use a machine timestamp to exchange instants, since a formatted display can use
conventions that a parser rejects.

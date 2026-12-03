# Date-only strings can display as the previous day

In Los Angeles, `new Date("2024-01-15").getDate()` returns `14`. JavaScript
interprets a date-only string in the ECMAScript date time string format as
midnight UTC. Adding a time without an offset switches to local time. Adding `Z`
makes the time UTC again.

## Observed behaviour

With `America/Los_Angeles` selected, Node parsed `2024-01-15` and
`2024-01-15T00:00:00Z` as `2024-01-15T00:00:00.000Z`. It parsed
`2024-01-15T00:00:00` as `2024-01-15T08:00:00.000Z`.

## Application considerations

Keep a birthday as a date-only value through storage and display to avoid an
off-by-one day error. If a field represents an instant, include an explicit
offset or `Z` in the serialised value.

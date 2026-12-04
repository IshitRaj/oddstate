# Date-only strings can display as the previous day

In Los Angeles, `new Date("2024-01-15").getDate()` returns `14`.
ECMAScript interprets this ISO-style date-only string as midnight UTC. That
instant is still 4 pm on 14 January in Los Angeles, and `getDate()` reads the
local day of the month.

## Observed behaviour

With `America/Los_Angeles` selected, Node produced these UTC instants.

- `2024-01-15` → `2024-01-15T00:00:00.000Z` (date-only defaults to UTC).
- `2024-01-15T00:00:00` → `2024-01-15T08:00:00.000Z` (no offset on a date-time means local time).
- `2024-01-15T00:00:00Z` → `2024-01-15T00:00:00.000Z` (`Z` explicitly selects UTC).

## Application considerations

Keep a birthday as a date-only value, such as the string `2024-01-15` or
separate year, month and day fields, to avoid an off-by-one day error. If a field represents an instant, include an explicit
offset or `Z` in the serialised value.

# Lord Howe’s DST gap shifts local times by 30 minutes

On 6 October 2024 in `Australia/Lord_Howe`, an appointment entered at `02:15`
resolves to `02:45`. At the spring-forward transition, the clock jumped from
`02:00` to `02:30` as the offset changed from UTC+10:30 to UTC+11:00. For a
nonexistent local time, the ECMAScript `Date` conversion uses the offset from
before the transition. That places the resolved instant 30 minutes later on
the local clock than the requested fields.

## Observed behaviour

With `Australia/Lord_Howe` selected, Node resolved `2024-10-06T02:15:00` to
`2024-10-05T15:45:00.000Z`, which displays as `02:45` locally. Only one elapsed
minute separated `01:59` from `02:30`. The expected fixture records
`getTimezoneOffset()` in minutes as UTC minus local time, so UTC+10:30 appears
as `-630`.

## Application considerations

For appointments entered as local clock times, decide whether to reject a
skipped time, move it or ask the user to choose. Comparing the requested fields
with the resolved instant’s local fields in the same zone exposes the shift.

# Why sorting RFC 3339 timestamps as text can reverse events

On the same date, `07:15:00Z` sorts before `08:45:00+02:00` as text. The second
event actually happened 30 minutes earlier because its clock was two hours ahead
of UTC.

## Putting events from two offices in order

A merged activity log may use RFC 3339 timestamps from different offices.
JavaScript's default string sort compares the written characters. It reaches the
different hour digits before the offsets. The `Z` means UTC.

Run `node example.mjs` on Node.js 24+. Both inputs specify their offset, so the
host time zone does not matter.

```js
const events = ["2024-05-01T08:45:00+02:00", "2024-05-01T07:15:00Z"];
console.log(events.toSorted()[0]); // 2024-05-01T07:15:00Z
const ordered = events.toSorted((a, b) => Date.parse(a) - Date.parse(b));
console.log(ordered[0]); // 2024-05-01T08:45:00+02:00
console.log(ordered.map((s) => new Date(s).toISOString()).join(", "));
// 2024-05-01T06:45:00.000Z, 2024-05-01T07:15:00.000Z
```

## When can text order work?

Subtracting two hours from 08:45 gives 06:45 UTC. Comparing milliseconds places
that instant first while keeping the original labels. For an index, fixed-width
UTC strings also work here. Use the same offset, the same spelling of it and the
same number of fractional digits throughout.

Validate inputs before sorting. `Date.parse()` can return `NaN`, and comparing
milliseconds can tie events that differ by microseconds. Keep finer precision if
needed and decide how to handle
[leap seconds outside JavaScript's date format](https://oddstate.dev/cases/date-rejects-rfc3339-leap-second).

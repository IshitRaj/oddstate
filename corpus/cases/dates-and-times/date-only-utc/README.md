# Why JavaScript dates sometimes show the previous day

JavaScript parses `"2024-01-15"` as midnight UTC. At that instant the clock in
Los Angeles reads 16:00 on 14 January, so `getDate()` returns `14`.

## A due date that moves on screen

Suppose a task form stores its due date as `2024-01-15`. Everyone should see 15
January. Converting that value to a `Date` and reading the local day quietly
introduces a time zone into a value that never had one. The result is an
off-by-one day error, which can affect birthdays as well as deadlines.

Save each JavaScript example separately as `example.mjs` and run it with Node.js
24+. For the first example, run `TZ=America/Los_Angeles node example.mjs` in a
POSIX shell. In PowerShell, set `$env:TZ = "America/Los_Angeles"` before running
`node example.mjs`.

```js
const dueDate = new Date("2024-01-15");
console.log(dueDate.toISOString()); // 2024-01-15T00:00:00.000Z
console.log(dueDate.getDate()); // 14 in America/Los_Angeles
console.log(new Date("2024-01-15T00:00:00").toISOString());
// 2024-01-15T08:00:00.000Z in America/Los_Angeles
```

## One instant, different calendar days

A calendar date identifies a day, such as a birthday or task deadline. An
instant identifies one point on the timeline, such as when a payment arrived.
JavaScript's `Date` stores an instant as milliseconds from the Unix epoch, the
start of 1 January 1970 UTC. It does not store the original time zone.

The
[ECMAScript date parsing rule](https://tc39.es/ecma262/2026/multipage/numbers-and-dates.html#sec-date.parse)
depends on whether the string includes a time and an offset.

- `2024-01-15` has no time, so it means midnight UTC.
- `2024-01-15T00:00:00` has a time but no offset, so it means midnight in the
  runtime's local zone.
- `2024-01-15T00:00:00Z` explicitly means midnight UTC. `Z` is the UTC
  designator.

Los Angeles was eight hours behind UTC that January. `toISOString()` shows the
instant in UTC. `getDate()` reads the day of the month in the local zone.
Neither method knows that the application meant a calendar deadline.

## Keep the calendar date's meaning

Store a calendar date as a string or as separate year, month and day fields.
Once you have a valid `YYYY-MM-DD` value, you can format it consistently by
using UTC for both parsing and display.

```js
function formatDueDate(isoDate) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return formatter.format(new Date(isoDate));
}

console.log(formatDueDate("2024-01-15")); // 15 January 2024
```

This function formats the day. It does not validate the input. For a real event,
save the instant with `Z` or an explicit offset and choose a display zone. For a
recurring appointment, keep the intended local time and named zone because the
offset can change.

Follow the
[lesson on calendar dates, instants and clock changes](https://oddstate.dev/guides/dates-and-time-zones)
to choose a model before doing arithmetic. In particular,
[adding 24 hours is different from advancing one local calendar day](https://oddstate.dev/cases/calendar-day-across-dst).

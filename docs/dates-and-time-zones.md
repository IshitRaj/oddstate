# Calendar dates, instants and clock shifts

## Choose what the value means

A task due on 15 January and a payment received at 09:30 are different kinds
of value. Before choosing a JavaScript API, decide what your application
needs to preserve.

A calendar date names a day without a time or time zone, such as `2024-01-15`.
An instant names a point on the timeline. `2024-01-15T00:00:00Z` names one
instant in UTC, the common reference time; `Z` marks that UTC offset.
A local appointment, such as 09:00 in Los Angeles, needs both a local date
and time and a rule for choosing the instant in that zone.

A UTC offset, such as `-08:00`, tells you the difference from UTC at one time.
A named zone, such as `America/Los_Angeles`, supplies rules whose offsets
can change with daylight saving and government decisions. An offset alone
cannot describe a repeating local appointment through those changes.

Use a date-only string or calendar fields for the task deadline. Use a
timestamp with an explicit offset or `Z` for the payment. For a recurring
appointment, preserve its local time, named zone and recurrence policy.
JavaScript's `Date` stores only an instant, not that complete appointment.

## A date without a time is not local midnight

Suppose everyone should see the same due date. Calling `new Date("2024-01-15")`
creates midnight UTC, not an unzoned calendar value. At that instant it is
still 14 January in Los Angeles.

Save each JavaScript block in this lesson separately as `example.mjs` and
run `node example.mjs` with Node.js 24+. The formatters name their zones, so
this example does not depend on your computer's local zone.

```js
const dueDate = new Date("2024-01-15");
for (const timeZone of ["America/Los_Angeles", "Asia/Kolkata"]) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeZone,
  });
  console.log(timeZone, formatter.format(dueDate));
}
// America/Los_Angeles 14 January 2024
// Asia/Kolkata 15 January 2024
```

Read [why a date-only string displays as the previous day](https://oddstate.dev/cases/date-only-utc)
for the parsing rule, original fixtures and a formatter that preserves a
valid calendar date. That case also compares an offsetless date-time with
an explicit UTC date-time. Adding a time without an offset changes the
parsing rule; it does not resolve which model the application should use.

## Local clocks skip forward and repeat

Now consider a reminder for 09:00 every local morning. A day on a calendar
is not always 24 elapsed hours. When the offset changes, the same local hour
on successive days can be 23 or 25 hours apart in a zone with one-hour
seasonal transitions.

This example starts at noon in Los Angeles on 9 March 2024. It compares
24 elapsed hours with noon on the next calendar day, using the offsets
applicable to those specific dates:

```js
const start = new Date("2024-03-09T12:00:00-08:00");
const after24Hours = new Date(start.getTime() + 24 * 60 * 60 * 1000);
const nextLocalNoon = new Date("2024-03-10T12:00:00-07:00");
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Los_Angeles",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
console.log(clock.format(after24Hours)); // 13:00
console.log(clock.format(nextLocalNoon)); // 12:00
console.log((nextLocalNoon.getTime() - start.getTime()) / 3_600_000); // 23
```

The explicit offsets here demonstrate one transition, not a scheduling
algorithm. For a recurring reminder, calculate the next calendar occurrence
using the chosen zone's rules. For a 24-hour expiry, elapsed milliseconds
may be exactly the desired policy. The [calendar day across DST case](https://oddstate.dev/cases/calendar-day-across-dst)
compares both operations in its configured environment.

Clock changes also create local times that never occur or occur twice.
[Lord Howe's spring transition skips 30 minutes](https://oddstate.dev/cases/lord-howe-dst-gap),
so a scheduler cannot assume every gap lasts one hour. During a repeated
hour, [two instants can share the same local clock reading](https://oddstate.dev/cases/dst-repeated-local-time).
Decide whether to reject, move or disambiguate such an appointment, and tell
the person entering it which policy applies. Silently choosing a different
hour may be wrong for their task.

## Sort instants, then choose a display

An event log needs chronological order even when sources use different
offsets. Lexical order compares text characters; it does not first convert
each timestamp to an instant.

```js
const timestamps = ["2024-01-01T00:30:00+01:00", "2024-01-01T00:00:00Z"];
console.log([...timestamps].sort().join(", "));
// 2024-01-01T00:00:00Z, 2024-01-01T00:30:00+01:00
console.log(
  [...timestamps].sort((a, b) => Date.parse(a) - Date.parse(b)).join(", "),
);
// 2024-01-01T00:30:00+01:00, 2024-01-01T00:00:00Z
```

The first event happened at 23:30 UTC on the previous day. The numeric sort
works here because both strings are valid timestamps in JavaScript's
supported format. Validate inputs and handle invalid dates before sorting;
`NaN` from an invalid parse is not a useful ordering policy. The
[mixed-offset timestamp case](https://oddstate.dev/cases/rfc3339-sort-different-offsets)
explains when RFC 3339 text ordering is safe, including consistent precision.

Formatting is another choice. A locale controls language and conventions;
a time zone determines the local reading of an instant. A calendar and hour
cycle can affect the output too. See [a locale whose default calendar changes the year](https://oddstate.dev/cases/intl-default-calendar-changes-year)
and [why midnight can display as 24:00](https://oddstate.dev/cases/intl-hour-cycle-midnight).
Set those options explicitly when the output contract requires them.

Calendar arithmetic has other boundaries too: [changing the month on 31 January can overflow February](https://oddstate.dev/cases/date-set-utc-month-overflow).
Choose whether the application should clamp, reject or roll an out-of-range
day instead of assuming the setter makes that decision for you.

## Turn the chosen policy into a regression test

For the due date, assert that all intended readers see 15 January. For the
payment, assert that displays in different zones still refer to the same
instant. For the reminder, test an ordinary day, a skipped time and a
repeated time in the named zone.

Start with the linked cases' fixtures and full verification tests. Keep their
original inputs and environment settings, then add assertions for your own
policy. Record runtime and time-zone data versions when a result depends on
zone rules. Passing in one zone does not establish behaviour in all zones.
The [regression testing guide](https://oddstate.dev/guides/testing-edge-cases) explains how to
keep these tests small and preserve the bytes that make them useful.

# Intl.DateTimeFormat can display 00:30 as 24:30

A 24-hour clock can show half past midnight as `24:30`. With
`Intl.DateTimeFormat`, the `h24` cycle numbers hours 1 to 24, while `h23` uses 0
to 23.

## A timetable with a surprising first departure

Suppose a timetable expects `00:30` for the first bus. Asking for a 24-hour
display leaves a choice about the midnight hour. Compare both cycles at half
past midnight and half past noon.

Run `node example.mjs` on Node.js 24+ with British English locale data. The
dates and the formatter all use UTC.

```js
for (const hourCycle of ["h23", "h24"]) {
  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    hourCycle,
    hour: "2-digit",
    minute: "2-digit",
  });
  for (const time of ["00:30", "12:30"]) {
    const date = new Date("2024-01-01T" + time + ":00Z");
    const fields = clock.formatToParts(date);
    const field = (name) => fields.find((p) => p.type === name).value;
    console.log(hourCycle, field("hour") + ":" + field("minute"));
  }
}
// h23 00:30
// h23 12:30
// h24 24:30
// h24 12:30
```

## Choose the first hour explicitly

`h24` changes the zero hour to 24 and leaves the minutes alone. No day has been
added. Reading the fields individually keeps the comparison independent of the
separator the locale uses.

Select `hourCycle: "h23"` for a display that must start at `00`. Avoid passing
the display label back to a parser. A JavaScript timestamp can use `24:00` for
the end of a day, but `24:30` falls outside that format. Even
[the displayed year can depend on locale choices](https://oddstate.dev/cases/intl-default-calendar-changes-year).

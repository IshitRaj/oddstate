# Date picks the earlier instant when a local time occurs twice

New York had two local times labelled 01:30 on 3 November 2024. Parsing
`2024-11-03T01:30:00` there with JavaScript `Date` picks the earlier one,
`05:30Z`.

## Which train did the passenger book?

A booking form that saves just the local date and time cannot distinguish two
departures an hour apart. When daylight saving time (DST) ended, the clock moved
back. The first 01:30 was four hours behind UTC (`05:30Z`). The second was five
hours behind (`06:30Z`). The `Z` marks UTC.

Save as `example.mjs` with Node.js 24+ and New York time zone data. On POSIX run
`TZ=America/New_York node example.mjs`. In PowerShell set
`$env:TZ = "America/New_York"` before `node example.mjs`.

```js
const local = "2024-11-03T01:30:00";
const first = new Date(local + "-04:00");
const second = new Date(local + "-05:00");
console.log(new Date(local).toISOString()); // 2024-11-03T05:30:00.000Z
console.log(first.toISOString()); // 2024-11-03T05:30:00.000Z
console.log(second.toISOString()); // 2024-11-03T06:30:00.000Z
console.log((second - first) / 3_600_000); // 1
for (const departure of [first, second]) {
  console.log(departure.getHours(), departure.getMinutes());
}
// 1 30
// 1 30
```

## Record the chosen occurrence

The offsetless timestamp uses the runtime's zone. An explicit offset gives the
difference from UTC and identifies a single instant. Show the two valid
departures with their offsets, then save the chosen instant. Keep the named zone
for local display. The offsets here belong to this date and place.

A cron scheduler needs a separate rule for whether a job runs once or twice. In
spring the opposite can happen, when
[a requested time never occurs](https://oddstate.dev/cases/lord-howe-dst-gap).

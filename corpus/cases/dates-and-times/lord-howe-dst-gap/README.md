# Lord Howe’s DST gap shifts local times by 30 minutes

On 6 October 2024 in `Australia/Lord_Howe`, JavaScript turns a local appointment
at 02:15 into 02:45. The spring daylight saving time (DST) gap on Lord Howe
Island lasted 30 minutes.

## Where did 02:15 go?

A booking form might offer every quarter hour. Here the clock advanced directly
from 01:59 to 02:30 one minute later. The UTC offset changed from +10:30 to
+11:00. That makes 02:15 a nonexistent local time.

Save as `example.mjs` with Node.js 24+ and Lord Howe zone data. Run
`TZ=Australia/Lord_Howe node example.mjs` on POSIX. In PowerShell set
`$env:TZ = "Australia/Lord_Howe"` before `node example.mjs`.

```js
const at = (time) => new Date("2024-10-06T" + time + ":00");
console.log((at("02:30") - at("01:59")) / 60000); // 1
console.log(at("01:59").getTimezoneOffset()); // -630
const booked = at("02:15");
console.log(booked.toISOString()); // 2024-10-05T15:45:00.000Z
console.log(booked.getHours(), booked.getMinutes()); // 2 45
const matches = booked.getHours() === 2 && booked.getMinutes() === 15;
console.log(matches); // false
```

## Check what the clock will actually show

For a gap, `Date` applies the offset from before the change. The resulting
instant falls after the jump, so the local display moves forward by 30 minutes.
`getTimezoneOffset()` uses UTC minus local time in minutes, which explains the
negative sign.

Comparing hours and minutes exposes the shift on this date. A booking form
should compare the full date and time in the intended zone, since a change can
also cross midnight. Offer another slot or confirm the shift with the customer.
The same check cannot detect
[a time that occurs twice](https://oddstate.dev/cases/dst-repeated-local-time).

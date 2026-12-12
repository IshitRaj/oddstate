# Adding 24 hours can change tomorrow’s local time

Adding 24 hours to 09:00 on 9 March 2024 in New York gives 10:00 the next
morning. A daily reminder for 09:00 needs to fire after only 23 elapsed hours
that day.

## Two ways to schedule tomorrow

A reminder for “tomorrow at nine” follows the local calendar. A countdown for
“24 hours from now” measures the gap between two instants, or points on the
timeline. Daylight saving time (DST) can make these two rules disagree.

Save as `example.mjs` with Node.js 24+ and current zone data. Run
`TZ=America/New_York node example.mjs` in a POSIX shell. In PowerShell set
`$env:TZ = "America/New_York"` before `node example.mjs`.

```js
const hour = 60 * 60 * 1000;
for (const day of ["2024-03-09", "2024-11-02"]) {
  const start = new Date(day + "T09:00:00");
  const elapsed = new Date(start.getTime() + 24 * hour);
  const local = new Date(start);
  local.setDate(local.getDate() + 1);
  console.log(elapsed.getHours(), local.getHours(), (local - start) / hour);
}
// 10 9 23
// 8 9 25
```

## What should stay fixed?

In spring the clock skips an hour. In autumn it repeats one. Adding 24 hours
gives 10:00 in March and 08:00 in November. `setDate` advances the calendar date
on a copy, keeping 09:00 in both cases. The last column shows how long that
took, 23 hours in spring and 25 in autumn.

Use elapsed time for a 24-hour countdown. For a reminder, keep the intended
local time and named zone. `setDate` uses the machine's local zone, which may
differ from the user's. A reminder during
[a repeated hour](https://oddstate.dev/cases/dst-repeated-local-time) also needs
a rule for which occurrence to use.

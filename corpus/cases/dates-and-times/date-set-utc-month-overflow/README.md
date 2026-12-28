# Why Date.setUTCMonth() skips February

Calling `setUTCMonth(1)` on 31 January 2023 gives 3 March. JavaScript numbers
months from zero, so `1` means February. Without a second argument, the method
tries to keep day 31.

## When is the next payment due?

A subscription starts on 31 January. If February has only 28 days, counting to
day 31 takes you three days into March. In a leap year it takes you two days
into March.

Run `node example.mjs` with Node.js 24+. Using UTC throughout keeps the result
independent of the local time zone.

```js
function february(year, preferredDay) {
  const lastDay = new Date(Date.UTC(year, 2, 0)).getUTCDate();
  return new Date(Date.UTC(year, 1, Math.min(preferredDay, lastDay)));
}

for (const year of [2023, 2024]) {
  const renewal = new Date(Date.UTC(year, 0, 31));
  renewal.setUTCMonth(1);
  console.log(renewal.toISOString().slice(0, 10));
  console.log(february(year, 31).toISOString().slice(0, 10));
}
// 2023-03-03
// 2023-02-28
// 2024-03-02
// 2024-02-29
```

## Choose a rule for short months

`Date.UTC(year, 2, 0)` asks for day zero of March. That means the day before 1
March, which is the last day of February. The helper picks the earlier of that
day and the preferred billing day. Keep the original preference of 31 so March
can return to the 31st.

For a renewal always due on the first, `setUTCMonth(1, 1)` selects 1 February
directly. These examples calculate calendar dates. If a payment also needs to
run at a particular local hour,
[choose the time zone separately](https://oddstate.dev/cases/calendar-day-across-dst).

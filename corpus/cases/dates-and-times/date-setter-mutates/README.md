# Why changing one JavaScript Date changes another

A checkout date copied with `const end = start` still points to the check-in
date. Moving the end forward by a day also moves the start. A one-day stay now
looks like a stay of zero days.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { arrival: "2025-04-08T00:00:00Z" };
const start = new Date(input.arrival);
const end = start;
const result = end.setUTCDate(end.getUTCDate() + 1);
assert.equal(start.getUTCDate(), 9);
assert.equal(result, start.getTime());
const arrival = new Date(input.arrival);
const departure = new Date(arrival);
departure.setUTCDate(departure.getUTCDate() + 1);
assert.equal(arrival.getUTCDate(), 8);
assert.equal(departure.getUTCDate(), 9);
```

## Copy the instant before changing it

The setter changes the object both names point to. Its return value is a number,
so saving that return value as the checkout date would also change the type your
code receives.

Create a separate Date from the original before setting the new day. The example
uses UTC dates. For a stay defined by local calendar days,
[account for clock changes](https://oddstate.dev/cases/calendar-day-across-dst)
when calculating elapsed hours.

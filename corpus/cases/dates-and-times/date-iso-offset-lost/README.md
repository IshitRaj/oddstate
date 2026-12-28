# Why toISOString() changes the time and drops the offset

A flight leaves at 09:00 in India. The saved timestamp says 03:30Z. The flight
has stayed at the same instant. The Z means the clock now shows UTC.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = {
  local: "2025-03-12T09:00:00+05:30",
  utc: "2025-03-12T03:30:00.000Z",
};
const departure = new Date(input.local);
assert.equal(departure.getTime(), Date.parse(input.utc));
assert.equal(departure.toISOString(), input.utc);
assert.notEqual(departure.toISOString(), input.local);
```

## What survives a round trip?

Subtract five hours and thirty minutes from 09:00 and you get 03:30. Both
strings become the same millisecond value. If you have two Date objects, compare
their `getTime()` values to see whether they represent the same instant.

For an event log, UTC makes instants easy to compare. Keep the original string
too if you need the exact spelling on a receipt. For future local schedules,
store the relevant time zone name so you can apply its rules on the scheduled
day.

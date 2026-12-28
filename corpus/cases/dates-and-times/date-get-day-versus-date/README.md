# JavaScript getDay() vs getDate() on a Sunday

On Sunday 14 January, a calendar cell can show 0 instead of 14. Both answers
describe the same day. One tells you which column to use on a Sunday-first
calendar, the other tells you what to print.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { instant: "2024-01-14T00:00:00Z" };
const day = new Date(input.instant);
assert.equal(day.getUTCDay(), 0);
assert.equal(day.getUTCDate(), 14);
const mondayFirst = (day.getUTCDay() + 6) % 7;
assert.equal(mondayFirst, 6);
```

## Which number belongs in the cell?

The UTC methods keep this example independent of the computer’s time zone.
Sunday is weekday 0 and Saturday is 6. In a Monday-first grid, adding six and
taking the remainder after division by seven moves Sunday to the last column.

Use `getDate()` and `getDay()` together for a local calendar. Use their UTC
counterparts together for a UTC calendar. Mixing the two can give you
[a weekday from a different date](https://oddstate.dev/cases/date-only-utc).

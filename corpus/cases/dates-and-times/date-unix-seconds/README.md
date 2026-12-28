# Why a JavaScript timestamp shows a date in 1970

A delivery scheduled for 2024 appears in January 1970 when the app passes
`1704067200` straight to `new Date()`. The timestamp needs a unit.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { seconds: 1704067200 };
const early = new Date(input.seconds);
assert.equal(early.toISOString().slice(0, 10), "1970-01-20");
const delivery = new Date(input.seconds * 1000);
assert.equal(delivery.toISOString(), "2024-01-01T00:00:00.000Z");
```

## Where the years went

Both clocks start at midnight UTC on 1 January 1970. The API counts seconds from
there. JavaScript counts thousandths of a second, so the same number covers only
about 20 days.

Convert once when reading a field documented in seconds. Use a name like
`createdAtSeconds` to keep the unit visible. A value already in milliseconds
needs no multiplication, and guessing from digit count can break older dates.

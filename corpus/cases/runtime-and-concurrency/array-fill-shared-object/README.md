# Why Array.fill() changes every row at once

Click once on the first row and all three counters change. The array contains
three ways to reach one counter object.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { size: 3, initial: 0 };
const counter = { count: input.initial };
const shared = new Array(input.size).fill(counter);
const sharedFirst = shared[0];
assert.ok(sharedFirst);
sharedFirst.count++;
assert.deepEqual(
  shared.map((row) => row.count),
  [1, 1, 1],
);
const rows = Array.from({ length: input.size }, () => ({
  count: input.initial,
}));
const first = rows[0];
assert.ok(first);
first.count++;
assert.deepEqual(
  rows.map((row) => row.count),
  [1, 0, 0],
);
```

## Create one object per slot

The counter passed to `fill` is created once, before the method runs. Updating a
property through any slot changes that one object. The function passed to
`Array.from` runs separately for each slot.

Use fill for a repeated primitive value like zero. For an editable grid, create
each row and its nested cells separately whenever they need independent state.

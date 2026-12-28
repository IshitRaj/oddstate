# Why filter() keeps every item with an async callback

An in-stock filter lets an empty shelf through. The callback eventually answers
false for zero, but `filter` has already decided to keep it.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { stock: [0, 5] };
const kept = input.stock.filter(async (count) => count > 0);
assert.deepEqual(kept, [0, 5]);
const available = await Promise.all(
  input.stock.map(async (count) => count > 0),
);
assert.deepEqual(available, [false, true]);
assert.deepEqual(
  input.stock.filter((_, i) => available[i]),
  [5],
);
```

## Collect the answers first

An async function returns a promise even when its body has no await. A promise
is an object and passes a truth test. The second version waits for the answers
in input order and filters using the resulting booleans.

Keep the callback synchronous for local values like these. For remote checks,
decide how a failed lookup should affect the list. A rejected check will reject
the combined promise.

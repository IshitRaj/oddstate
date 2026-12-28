# Why map() skips an array created with new Array(3)

A page picker has space for three numbers and displays none. `new Array(3)` sets
the length without creating a value at any of the three positions.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { pages: 3 };
const slots = new Array(input.pages);
const skipped = slots.map((_, i) => i + 1);
assert.equal(skipped.length, 3);
assert.equal(Object.hasOwn(skipped, 0), false);
const pages = Array.from({ length: input.pages }, (_, i) => i + 1);
assert.deepEqual(pages, [1, 2, 3]);
```

## An empty slot differs from undefined

The mapped array still has length three. Its first property is absent because
the callback never ran for it. Filling the array with actual undefined values
would create entries the callback can visit.

Use `Array.from` with a length and an index-based function to build the numbers
in one step. If you process an existing list, check whether gaps carry meaning
before turning them into values.

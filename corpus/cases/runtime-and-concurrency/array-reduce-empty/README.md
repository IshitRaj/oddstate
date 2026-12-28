# Why reduce() throws on an empty array

A receipt totals correctly until a filter removes every item. The addition never
runs. JavaScript throws a TypeError while trying to find the first value for the
running total.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { prices: [4, 8], minimum: 10 };
const selected = input.prices.filter((price) => price >= input.minimum);
assert.throws(() => selected.reduce((a, b) => a + b), TypeError);
assert.equal(
  selected.reduce((a, b) => a + b, 0),
  0,
);
assert.equal(
  input.prices.reduce((a, b) => a + b, 0),
  12,
);
```

## What should an empty total mean?

With a starting value of zero, the total begins at zero and stays there if no
items remain. A non-empty list still adds every price once.

Choose a start that fits the operation. Zero works for adding prices. For the
cheapest price, starting at zero could invent a lower price than any item on
sale. Handle an empty selection separately in that case.

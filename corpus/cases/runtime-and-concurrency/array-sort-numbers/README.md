# Why JavaScript sort() puts 10 before 2

Page 10 appears before page 2 because JavaScript compares their text by default.
The first character of "10" is 1, which comes before 2.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { pages: [2, 10, 1] };
const textOrder = [...input.pages].sort();
assert.deepEqual(textOrder, [1, 10, 2]);
const ordered = [...input.pages].sort((a, b) => a - b);
assert.deepEqual(ordered, [1, 2, 10]);
assert.deepEqual(input.pages, [2, 10, 1]);
```

## Give the comparison a direction

A comparison function returns a negative number when the first value should come
earlier. Subtraction gives that answer for ordinary finite numbers. The sort
also changes the array it receives.

Copy first if the original order matters elsewhere. For values read from a form,
check that each one really is a finite number before sorting. Decide where
missing values belong instead of leaving that to subtraction.

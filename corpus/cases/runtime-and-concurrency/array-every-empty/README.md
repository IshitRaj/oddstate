# Why JavaScript every() returns true for an empty array

A document with no reviews can look approved if the only check is
`reviews.every(Boolean)`. No reviewer has said yes, but nobody has said no
either.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { reviews: [], mixed: [true, false], approved: [true] };
assert.equal(input.reviews.every(Boolean), true);
assert.equal(input.mixed.every(Boolean), false);
const results = [input.reviews, input.mixed, input.approved].map(
  (reviews) => reviews.length > 0 && reviews.every(Boolean),
);
assert.deepEqual(results, [false, false, true]);
```

## Two questions for an approval rule

The method returns false at the first failing entry. With an empty list the
callback never runs, so the method reaches the end and returns true. A list
containing false takes the other path.

For a list of boolean answers, check the length as well as the answers. This
assumes every position has a value. In a sparse array such as `new Array(1)`,
the length is 1 but `every` skips the empty slot. Validate the entries first
if your list can have gaps.

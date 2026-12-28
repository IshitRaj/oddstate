# Why includes(NaN) works but indexOf(NaN) returns -1

An import can report a bad reading and then fail to locate it. `includes(NaN)`
returns true, yet `indexOf(NaN)` says the item is missing.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { values: ["4", "missing", "7"] };
const readings = input.values.map(Number);
assert.equal(readings.includes(NaN), true);
assert.equal(readings.indexOf(NaN), -1);
const index = readings.findIndex(Number.isNaN);
assert.equal(index, 1);
assert.equal(input.values[index], "missing");
```

## Two ways to compare values

The middle string becomes NaN when converted to a number. Strict equality treats
NaN as unequal to itself. The comparison used by includes, called SameValueZero,
treats two NaN values as equal.

To show the original bad field, find the index using `Number.isNaN` and read the
text at that position. If Infinity is invalid too, check that each converted
value is finite.

# Why map(parseInt) returns NaN for valid digits

Mapping `parseInt` over "10", "10" and "10" gives 10, NaN and 2. The text never
changes. The extra argument supplied by `map` does.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { values: ["10", "10", "10"] };
assert.deepEqual(input.values.map(parseInt), [10, NaN, 2]);
assert.deepEqual(
  input.values.map((value) => parseInt(value, 10)),
  [10, 10, 10],
);
assert.equal(parseInt("10px", 10), 10);
```

## What base is each call using?

At index zero the base is inferred as decimal for this string. Base one is
invalid. At index two the string is read in binary, where 10 means two.

Wrap the parser in a function that supplies base ten. If the whole field must
contain digits, check that first. Even in base ten, `parseInt` can read a
leading number and leave the rest of a string unused.

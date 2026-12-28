# Why JSON loses the minus sign in -0

A measurement approaching zero from below can arrive as `-0` and come back as
`0`. A test using triple equals passes for both values, even though the sign
changed.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { raw: "-0" };
const reading = JSON.parse(input.raw);
assert.equal(reading === 0, true);
assert.ok(Object.is(reading, -0));
const wire = JSON.stringify(reading);
assert.equal(wire, "0");
assert.equal(Object.is(JSON.parse(wire), -0), false);
```

## How to check the sign

JavaScript has two signed zeros. Ordinary equality treats them as equal.
`Object.is()` keeps them apart. The JSON writer uses the ordinary decimal
spelling for zero, so a second reader has no sign to recover.

When the sign records a direction, store that direction in its own field or
agree on a string representation. For a count where either zero means no items,
the shorter numeric form is enough.

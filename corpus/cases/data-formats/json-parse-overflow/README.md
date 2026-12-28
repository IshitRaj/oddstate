# Why JSON.parse() can return Infinity for a number

A sensor upload passes JSON parsing but the maximum reading becomes Infinity.
The exponent in `1e400` asks for 1 followed by 400 zeros. That is too large for
a finite JavaScript Number.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { large: "1e300", overflow: "1e400" };
const high = JSON.parse(input.large);
const tooHigh = JSON.parse(input.overflow);
assert.equal(Number.isFinite(high), true);
assert.equal(tooHigh, Infinity);
assert.equal(Number.isFinite(tooHigh), false);
assert.equal(JSON.stringify(tooHigh), "null");
```

## Parsing checks the spelling

The JSON grammar allows both exponents below and above the range a particular
reader can store. Here 1e300 stays finite and 1e400 overflows. Writing the
second result back to JSON
[changes it to null](https://oddstate.dev/cases/json-nonfinite-null).

Check the type and the allowed range for each measurement. If you need exponents
this large, agree on decimal text and a reader that can work with the required
range. A finite value can still be too large for the sensor.

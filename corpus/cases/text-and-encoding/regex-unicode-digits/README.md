# Why JavaScript regex \d misses Arabic-Indic digits

A form accepts 42 and rejects ٤٢. Adding the Unicode flag to `\d` leaves the
result unchanged. That shortcut still means the characters 0 through 9.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { arabic: "٤٢", ascii: "42" };
assert.ok(/^\d+$/u.test(input.ascii));
assert.equal(/^\d+$/u.test(input.arabic), false);
assert.ok(/^\p{Decimal_Number}+$/u.test(input.arabic));
assert.ok(Number.isNaN(Number(input.arabic)));
```

## Matching and converting are separate

The Unicode property `Decimal_Number` includes both spellings. JavaScript’s
Number conversion still cannot read these Arabic-Indic characters as a number.
Passing the first check alone would let NaN into the calculation.

For a multilingual input, support the chosen scripts in both validation and
conversion. For a protocol limited to ASCII digits, make the format clear and
show the user an accepted example.

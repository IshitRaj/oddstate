# Why Date.UTC() turns year 42 into 1942

An archive entry for year 42 can jump forward 1,900 years. `Date.UTC(42, 0, 1)`
treats 42 as shorthand for 1942.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { year: 42 };
const shorthand = new Date(Date.UTC(input.year, 0, 1));
assert.equal(shorthand.getUTCFullYear(), 1942);
const archive = new Date(0);
archive.setUTCFullYear(input.year, 0, 1);
assert.equal(archive.toISOString(), "0042-01-01T00:00:00.000Z");
```

## How to enter the full year

The shorthand applies even if the number came from the four-character string
`0042`. Once converted to a number, those leading zeros are gone. The setter
accepts the year as written.

For a historical calendar that follows JavaScript’s Gregorian rules, start from
a known UTC instant and set the year, month and day together. If the form
accepts short modern dates, define the century rule explicitly before storing
them.

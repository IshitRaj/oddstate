# Why Date.UTC() turns month 12 into January

A reader picks 1 December 2025. Passing the form’s month number, 12, to
`Date.UTC()` books 1 January 2026. January already has index zero.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { year: 2025, month: 12, day: 1 };
const { year, month, day } = input;
const shifted = new Date(Date.UTC(year, month, day));
assert.equal(shifted.toISOString().slice(0, 10), "2026-01-01");
const chosen = new Date(Date.UTC(year, month - 1, day));
assert.equal(chosen.toISOString().slice(0, 10), "2025-12-01");
```

## Translate the month once

Index 11 means December. Index 12 means twelve months after January, so
JavaScript moves into the next year. The day follows a different rule and starts
at 1.

Check that the incoming month is an integer from 1 to 12, then subtract one at
the boundary. Keep the original day unchanged. If you also accept typed dates,
compare the result with all three requested fields to catch impossible dates.

# Why Date.UTC(2024) and new Date(2024) disagree

A yearly report can start two seconds after midnight in 1970 if its start date
comes from `new Date(2024)`. The one-number constructor reads a timestamp.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { year: 2024 };
assert.equal(new Date(input.year).toISOString(), "1970-01-01T00:00:02.024Z");
const start = Date.UTC(input.year);
assert.equal(typeof start, "number");
assert.equal(new Date(start).toISOString(), "2024-01-01T00:00:00.000Z");
```

## Build the start of a year

With just a year, `Date.UTC()` fills in 1 January at midnight UTC. It returns a
number. Wrapping that number in `new Date()` gives you the object whose methods
can format the instant.

Use the UTC version for a report whose year starts at midnight UTC. A business
year tied to another time zone needs its own boundary. For historical years,
also check
[how Date.UTC handles years below 100](https://oddstate.dev/cases/date-utc-small-year).

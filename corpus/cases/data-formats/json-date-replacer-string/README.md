# Why a JSON.stringify() replacer sees a string for a Date

A calendar export asks the replacer to convert each Date to milliseconds. The
output still contains a string. The Date has already converted itself before the
callback sees the value.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { start: "2024-01-01T00:00:00Z" };
const start = new Date(input.start);
const wire = JSON.stringify({ start }, (key, value) =>
  value instanceof Date ? value.getTime() : value,
);
assert.equal(wire, '{"start":"2024-01-01T00:00:00.000Z"}');
assert.ok(Number.isFinite(start.getTime()));
assert.equal(
  JSON.stringify({ start: start.getTime() }),
  '{"start":1704067200000}',
);
```

## Who formats the date first?

For a valid Date, `toJSON()` produces a UTC string. The replacer receives that
string for the event field, so its Date check fails. An
[invalid Date can reach it as null](https://oddstate.dev/cases/date-timeclip-range).

If the API requires milliseconds, get them from the original Date while building
the payload. Check the number is finite before sending it. Guessing which
strings used to be dates can also change ordinary text fields.

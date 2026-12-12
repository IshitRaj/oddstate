# Why an out-of-range JavaScript Date becomes null in JSON

JavaScript accepts a timestamp of `8640000000000000` milliseconds. Adding even
one millisecond produces an invalid `Date`. `toISOString()` throws, but
`JSON.stringify()` silently writes `null` for that same date.

## A missing timestamp or a bad measurement?

Suppose a data feed uses `null` for “never measured”. If an invalid reading
turns into `null` during export, a consumer cannot tell the two situations
apart.

Run `node example.mjs` with Node.js 24+. These numbers count milliseconds from
midnight UTC on 1 January 1970, the Unix epoch.

```js
const limit = 8640000000000000;
console.log(new Date(limit).toISOString()); // +275760-09-13T00:00:00.000Z
const bad = new Date(limit + 1);
console.log(bad.getTime()); // NaN
console.log(JSON.stringify({ at: bad })); // {"at":null}
try {
  bad.toISOString();
} catch (error) {
  console.log(error.name); // RangeError
}

function exportTime(ms) {
  if (!Number.isInteger(ms)) {
    throw new TypeError("Expected whole milliseconds");
  }
  const date = new Date(ms);
  if (!Number.isFinite(date.getTime())) {
    throw new RangeError("Invalid epoch milliseconds");
  }
  return date.toISOString();
}
console.log(exportTime(0)); // 1970-01-01T00:00:00.000Z
try {
  exportTime(limit + 1);
} catch (error) {
  console.log(error.message); // Invalid epoch milliseconds
}
```

## Check the number before writing JSON

ECMAScript calls its range check `TimeClip`. Both endpoints, 100 million days
before and after the epoch, are valid. Beyond either end the internal time
becomes `NaN`. The date's `toJSON` method returns `null` for that non-finite
value.

The helper requires whole milliseconds. Also check the producer's units and the
dates your application allows. A timestamp in microseconds can pass both checks
and still produce a date thousands of years in the future. If the feed carries
[calendar dates without times](https://oddstate.dev/cases/date-only-utc), it may
not need an instant at all.

# Why Node’s Date.parse() rejects an RFC 3339 leap second

`Date.parse("2016-12-31T23:59:60Z")` returns `NaN` in Node.js. RFC 3339 permits
that leap second, but JavaScript's standard date format only allows seconds from
`00` to `59`.

## A timestamp between two log entries

At the end of 2016, timekeepers added an extra second to UTC. A sensor recording
every second could log `23:59:59`, `23:59:60` and then `00:00:00`. The `Z` marks
each label as UTC, so the machine's local zone plays no part.

Run `node example.mjs` with Node.js 24+.

```js
const before = Date.parse("2016-12-31T23:59:59Z");
const raw = "2016-12-31T23:59:60Z";
const after = Date.parse("2017-01-01T00:00:00Z");
console.log(Date.parse(raw)); // NaN
console.log(after - before); // 1000

const ms = Date.parse(raw);
const record = Number.isFinite(ms) ? { raw, ms } : { raw, needsReview: true };
console.log(JSON.stringify(record));
// {"raw":"2016-12-31T23:59:60Z","needsReview":true}
```

## Keep the label if the extra second matters

JavaScript's `Date` model assigns 86,400 seconds to every day. In that model the
timestamps on either side of the leap second are only 1,000 milliseconds apart.
Mapping the extra reading to midnight would give two different readings the same
timestamp.

The example keeps unparsed text for review. A failed parse alone cannot identify
a real leap second. Check announced dates with a leap-second-aware parser if
exact ordering matters. For a narrower input contract, reject unsupported labels
explicitly before
[an invalid Date turns into JSON null](https://oddstate.dev/cases/date-timeclip-range).

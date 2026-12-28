# Where Promise.any() puts the individual errors

Both download mirrors fail. Logging the outer error alone can hide which mirror
timed out. The individual reasons are available on `error.errors`.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { primary: "timeout", backup: "offline" };
const backup = Promise.reject(input.backup);
const primary = backup.catch(() => Promise.reject(input.primary));
await assert.rejects(Promise.any([primary, backup]), (error) => {
  assert.ok(error instanceof AggregateError);
  assert.deepEqual(error.errors, ["timeout", "offline"]);
  return true;
});
assert.equal(await Promise.any([backup, Promise.resolve("ok")]), "ok");
```

## Match each reason to a mirror

The backup rejects first. Its rejection triggers the primary failure in this
example, fixing the order without a clock. The outer error still lists the
primary reason first because that promise was first in the input.

Keep the mirror IDs in the same order as the promises. If one mirror succeeds,
`Promise.any` returns its value without collecting a report for you. Use
`allSettled` if you need every outcome.

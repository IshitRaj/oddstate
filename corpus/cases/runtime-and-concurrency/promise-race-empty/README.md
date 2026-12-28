# Why Promise.race([]) never settles

A service waits for the fastest mirror. Once all mirrors are disabled, the wait
has no possible winner. The empty race can neither fulfil nor reject on its own.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { mirrors: [] };
const first = Promise.race(input.mirrors);
assert.equal(
  await Promise.race([first, Promise.resolve("fallback")]),
  "fallback",
);
assert.deepEqual(await Promise.all(input.mirrors), []);
const status = input.mirrors.length === 0 ? "no mirrors" : await first;
assert.equal(status, "no mirrors");
```

## Test the empty branch without hanging

The test puts a ready fallback after the empty race. If the empty race had
already fulfilled, it would win that second race. The fallback wins instead. The
specification explains why the empty race will stay pending beyond this check.

Handle an empty selection before starting work. A status like “no mirrors” may
be more useful than a timeout. For a batch that only needs to wait for all jobs,
an empty result from `Promise.all` may already be right.

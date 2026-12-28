# Why await forEach() finishes before async callbacks

A batch reports success while both saves are still waiting. `forEach` calls each
callback and returns undefined. Putting `await` before that return value gives
the caller no handle on the pending saves.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { jobs: ["invoice", "receipt"] };
const done = new Set();
await input.jobs.forEach(async (job) => {
  await Promise.resolve();
  await Promise.resolve();
  done.add(job);
});
assert.equal(done.size, 0);
await Promise.resolve();
assert.equal(done.size, 2);
const saved = await Promise.all(
  input.jobs.map(async (job) => job.toUpperCase()),
);
assert.deepEqual(saved, ["INVOICE", "RECEIPT"]);
```

## Wait for the work you started

Each callback here pauses twice. The caller resumes between those pauses, so the
list is still empty at the first check. One more `await` lets both callbacks
finish. Guessing how many pauses to wait for would break as soon as the work
changes.

Use `map` to collect the promises when jobs can run together. Use a loop with an
await inside when order matters. If one job fails,
[other jobs can still finish](https://oddstate.dev/cases/promise-all-rejection-side-effects).

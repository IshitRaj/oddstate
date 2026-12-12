# Promise.all() can reject before another task writes

`Promise.all()` rejects as soon as one input rejects. Other tasks can still
finish and change shared data after the caller has entered its error handler.

## An audit entry arrives after the error

An importer starts a data update and an audit write together. If the update
fails, a retry might start before the first audit entry appears. Here
`Promise.withResolvers()` lets us control when the audit entry appears. The
write waits on `gate.promise` until we call `gate.resolve()`.

Run `node example.mjs` with Node.js 24+.

```js
const log = [];
const gate = Promise.withResolvers();
const write = gate.promise.then(() => {
  log.push("attempted");
});
const update = Promise.reject(new Error("Import failed"));
const tasks = [update, write];

try {
  await Promise.all(tasks);
} catch (error) {
  console.log(error.message, log.length); // Import failed 0
}
gate.resolve();
const results = await Promise.allSettled(tasks);
console.log(results.map((result) => result.status).join(",")); // rejected,fulfilled
console.log(log.join(",")); // attempted
```

## Wait before cleaning up

The log is empty inside `catch`. Releasing the waiting write adds `attempted`
even though the update has already failed. `allSettled` waits until every input
has either succeeded or failed. Check each result before deciding whether to
retry.

Use early rejection if the caller can respond immediately and the remaining work
is safe to finish. When operations support
[explicit cancellation with an AbortSignal](https://oddstate.dev/cases/abort-signal-late-listener),
request it and wait for cleanup. Cancellation cannot undo a write that already
happened.

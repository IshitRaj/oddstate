# An AbortSignal does not replay abort for late listeners

An `AbortSignal` sends its `abort` event only once. A listener added afterwards
will never run, but `signal.aborted` and `signal.reason` still tell you what
happened.

## A cancelled job starts anyway

Imagine a file parser that waits in a queue. The caller cancels while the job is
waiting. By the time the parser attaches its listener, the one notification has
already gone out.

Run `node example.mjs` with Node.js 24+. An `AbortController` lets the caller
request cancellation. Its `signal` is the object handed to the work.

```js
const controller = new AbortController();
const { signal } = controller;
const reason = new Error("Left queue");
signal.addEventListener("abort", () => console.log("early"), { once: true });
controller.abort(reason); // early
signal.addEventListener("abort", () => console.log("late"), { once: true });
controller.abort(new Error("Again"));
console.log(signal.aborted, signal.reason === reason); // true true

function startJob(signal) {
  signal.throwIfAborted();
  return "started";
}
try {
  startJob(signal);
} catch (error) {
  console.log(error === reason); // true
}
```

## Check the state before starting

Only `early` appears in the log. Calling `abort()` a second time leaves the
original reason in place and sends no new event. `throwIfAborted` checks that
state immediately, so the parser can stop before opening a file.

For work that continues asynchronously, pass the signal to an API that supports
it or listen for cancellation during the operation. Remove your listener on
completion even if no abort occurred.
[Waiting for several promises together](https://oddstate.dev/cases/promise-all-rejection-side-effects)
does not automatically cancel any of them.

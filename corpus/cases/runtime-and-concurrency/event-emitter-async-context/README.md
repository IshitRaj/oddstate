# Why an EventEmitter listener can log the wrong request ID

A normal Node `EventEmitter` listener sees the context active when someone calls
`emit()`. Registering it during request 42 does not guarantee that its logs will
carry that request ID.

## One job, two log entries

A queue worker finishes a job for request 42. Should the log show the request ID
or the worker ID? `AsyncLocalStorage` associates a value with a chain of work,
so a logger can read that value without every caller passing it along.

Run `node example.mjs` with Node.js 24+.

```js
import { AsyncLocalStorage } from "node:async_hooks";
import { EventEmitter } from "node:events";

const context = new AsyncLocalStorage();
const jobs = new EventEmitter();
const log = (result) => console.log(context.getStore(), result);

context.run("request-42", () => {
  jobs.once("done", log);
  const inRequest = AsyncLocalStorage.snapshot();
  jobs.once("done", (result) => inRequest(log, result));
});
context.run("queue", () => jobs.emit("done", "saved"));
// queue saved
// request-42 saved
```

## Decide whose work the log describes

`emit` calls both listeners immediately in registration order. The first reads
the queue's value. The second uses a function captured while the request was
active. That function runs `log` in the saved context with the same result.

For worker diagnostics the queue label may be enough. To trace a request,
capture its context with `snapshot()` or pass the request ID explicitly. If
several jobs share an emitter, you still need to match each result to the right
job and
[register the listener before the event arrives](https://oddstate.dev/cases/events-once-same-tick).

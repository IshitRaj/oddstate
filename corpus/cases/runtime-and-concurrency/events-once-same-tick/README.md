# Why awaiting events.once() twice can miss the second event

Awaiting `once(emitter, "ready")` before listening for `finished` can miss the
second event. Node calls listeners immediately, but the code after `await`
resumes later.

## Two notifications in one turn

Imagine a loader that can finish immediately when the data is cached. Both
notifications can arrive during one callback. Calling `once` installs a listener
and returns a promise for the next event. It cannot retrieve an event that
already happened.

Run `node example.mjs` with Node.js 24+. The first attempt cancels the late wait
so the example can finish.

```js
import { EventEmitter, once } from "node:events";

const loader = new EventEmitter();
function start() {
  process.nextTick(() => {
    loader.emit("ready", "open");
    loader.emit("finished", "saved");
  });
}

start();
console.log((await once(loader, "ready"))[0]); // open
const controller = new AbortController();
const late = once(loader, "finished", { signal: controller.signal });
controller.abort();
try {
  await late;
} catch (error) {
  console.log(error.name); // AbortError
}

const ready = once(loader, "ready");
const finished = once(loader, "finished");
start();
const results = await Promise.all([ready, finished]);
console.log(results.flat().join(",")); // open,saved
```

## Subscribe before starting

The `process.nextTick` callback runs both `emit` calls before the first `await`
resumes. The late listener never sees `finished`. Calling `abort()` ends that
wait with `AbortError`.

In the second attempt, calling `once` twice installs both listeners before
`start()`. `Promise.all` just collects their results.

If the operation can fail without emitting every event, arrange to remove
outstanding listeners.
[Promise.all does not cancel the remaining work](https://oddstate.dev/cases/promise-all-rejection-side-effects)
when one wait fails.

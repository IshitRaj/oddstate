# A Worker keeps the environment from when it was created

A Node worker created while a setting is `draft` can still read `draft` after
the parent changes it to `active`. The default worker environment is a copy
taken at creation.

## Which setting will the next job use?

An export service might reuse a pool of workers. The parent changes a setting
between jobs and expects every worker to see it. Here a message makes the worker
wait until after the change before it reads `process.env`.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24+. The
worker loads the same file. `isMainThread` selects which part runs on each side.

```js
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { once } from "node:events";

if (isMainThread) {
  process.env.ODDSTATE_WORKER_MODE = "draft";
  const worker = new Worker(new URL(import.meta.url));
  process.env.ODDSTATE_WORKER_MODE = "active";
  const reply = once(worker, "message");
  worker.postMessage(process.env.ODDSTATE_WORKER_MODE);
  const [values] = await reply;
  console.log(values.join(",")); // draft,worker-only,active
  console.log(process.env.ODDSTATE_WORKER_MODE); // active
} else {
  parentPort.once("message", (mode) => {
    const initial = process.env.ODDSTATE_WORKER_MODE;
    process.env.ODDSTATE_WORKER_MODE = "worker-only";
    parentPort.postMessage([initial, process.env.ODDSTATE_WORKER_MODE, mode]);
  });
}
```

## Pass changing values with the job

The worker receives `active` through the message, yet its own environment still
says `draft`. Changing that copy to `worker-only` leaves the parent at `active`.
Because the worker reads the setting inside the message handler, this result
does not depend on how quickly it starts.

Send a value with each job when the choice should stay fixed for that job. Node
also offers `SHARE_ENV` for deliberate shared changes. If configuration is an
object, check
[which properties survive worker messaging](https://oddstate.dev/cases/worker-message-drops-class-prototype).

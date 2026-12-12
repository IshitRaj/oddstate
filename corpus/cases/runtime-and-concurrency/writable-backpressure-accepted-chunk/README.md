# Why a writable stream can accept a chunk and return false

When a healthy Node writable stream returns `false` from `write("Q7")`, it has
accepted `Q7`. Wait for `drain` before sending the next chunk. Retrying `Q7` can
duplicate it.

## Did the export queue accept the record?

A producer can generate records faster than a destination can process them.
Backpressure is the signal to slow down. In this byte stream, `highWaterMark: 2`
asks the producer to pause when two bytes are waiting for the destination to
finish.

Run `node example.mjs` with Node.js 24+. This destination deliberately holds its
completion callback until we release it.

```js
import { once } from "node:events";
import { Writable } from "node:stream";

const received = [];
let complete;
const sink = new Writable({
  highWaterMark: 2,
  write(chunk, encoding, done) {
    received.push(chunk.toString());
    complete = done;
  },
});
const canContinue = sink.write("Q7");
console.log(canContinue, received.join(",")); // false Q7
const drained = once(sink, "drain");
complete();
await drained;
console.log(sink.writableNeedDrain, received.length); // false 1
sink.end();
```

## What the drain event means

The first output line shows that `Q7` reached the destination before `write`
returned. Calling `complete()` tells Node those bytes have been processed. The
`drain` event signals that the producer may continue. The count stays at one
because the producer never resends `Q7`.

In a manual loop, wait only when a write returns `false` and handle errors or
closure while waiting. For a readable source,
[pipeline can manage the flow and report failures](https://oddstate.dev/cases/pipeline-premature-close-prefix).
Draining a queue alone does not prove the entire export finished.

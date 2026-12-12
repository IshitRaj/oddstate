# Why a Node stream pipeline can fail after delivering data

A destination can receive `job=import` and still see its pipeline fail with
`ERR_STREAM_PREMATURE_CLOSE`. The sender can close the stream before signalling
that the export is complete.

## Did the export finish?

An importer might use the first line of an export to identify the job. Compare
two sources that deliver the same line. One finishes normally and the other
breaks off immediately afterwards.

Run `node example.mjs` with Node.js 24+. A `PassThrough` stream forwards bytes
unchanged. Two of them let us compare normal completion with an interruption in
memory.

```js
import { once } from "node:events";
import { PassThrough } from "node:stream";
import { pipeline } from "node:stream/promises";

for (const normal of [true, false]) {
  const source = new PassThrough();
  const destination = new PassThrough();
  const received = once(destination, "data");
  const complete = pipeline(source, destination);
  source.write("job=import");
  const [chunk] = await received;
  console.log(chunk.toString());
  if (normal) {
    source.end();
  } else {
    source.destroy();
  }
  try {
    await complete;
    console.log("finished");
  } catch (error) {
    console.log(error.code);
  }
}
// job=import
// finished
// job=import
// ERR_STREAM_PREMATURE_CLOSE
```

## Wait for the completion signal

Both runs wait for delivery before closing the source. `end()` tells the stream
that the writer has finished. Destroying the source here closes it without that
signal. The pipeline rejects, but it cannot take back the bytes already
delivered.

Keep partial output separate until the pipeline succeeds. If the producer itself
could stop early with a normal end, also check an expected length or record
count. When writing directly to a stream,
[a false return value asks the producer to pause](https://oddstate.dev/cases/writable-backpressure-accepted-chunk).

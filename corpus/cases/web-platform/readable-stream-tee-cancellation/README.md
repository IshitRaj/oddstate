# Why cancelling one ReadableStream branch can leave you waiting

Cancelling one branch of a split `ReadableStream` leaves the other branch
readable. The first cancellation promise can stay pending while the second
branch still needs the source.

## Closing the preview while the archive reads

A download tool might preview one record while saving the complete file in an
archive. `tee()` splits the source into two branches that each receive the data.
Closing the preview alone should leave the archive able to continue.

Run `node example.mjs` with Node.js 24+. The source stays open after queuing one
record.

```js
let stopped = false;
const source = new ReadableStream({
  start(controller) {
    controller.enqueue("record");
  },
  cancel(reasons) {
    console.log(reasons.join(","));
  },
});
const [preview, archive] = source.tee();
const reader = archive.getReader();
try {
  const first = preview.cancel("preview").then(() => {
    stopped = true;
  });
  const item = await reader.read();
  console.log(item.value, stopped);
  await Promise.all([first, reader.cancel("archive")]);
  console.log(stopped);
} finally {
  reader.releaseLock();
}
// record false
// preview,archive
// true
```

The `false` beside `record` shows the archive could still read while the
preview’s cancellation was pending. Once both branches cancelled, the source
received the two reasons together in branch order.

## Cancel both branches without getting stuck

Awaiting the first cancellation before touching the archive would stall here. If
the archive should keep going, let it finish. If both branches should stop,
begin both cancellations before awaiting their results.

The archive already has a reader, so the example cancels through that reader.
[A reader locks its stream](https://oddstate.dev/cases/response-body-lock-versus-disturbed)
until it releases the lock.

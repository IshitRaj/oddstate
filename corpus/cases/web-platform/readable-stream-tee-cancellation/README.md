# Cancelling one teed stream leaves its sibling readable

After `ReadableStream.tee()` splits a stream, cancelling a preview branch
leaves the archive branch able to read. The tee keeps its source active
for that branch. The first `cancel()` can remain pending until the sibling
cancels or the source finishes.

## Observed behaviour

The preview’s cancellation was still pending after the archive read the
queued record. The source’s `cancel()` ran once, after the archive also
cancelled, and received both reasons in branch order. The source remained
open during the first cancellation.

## Application considerations

If the same code needs to cancel both branches, start both cancellations before
awaiting either, for example with `Promise.all([preview.cancel(), archive.cancel()])`.
If the branches have active readers, cancel through those readers. Awaiting
the first cancellation before handling the second can stall teardown while
the sibling remains open.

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

If the same code owns both branches, start cancellation of the first
without awaiting it before dealing with the second. With separate
consumers, make teardown account for a branch that stops reading while
the sibling still needs data.

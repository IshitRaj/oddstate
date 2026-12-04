# Promise.all() can reject before another task writes

Suppose an import and an audit write are both in progress. If the import fails,
`await Promise.all([importResult, auditWrite])` can throw while the audit write
is still running. `Promise.all()` settles its own promise on the first
rejection. It has no cancellation mechanism for the underlying operations.

## Observed behaviour

One input failed while the audit write was waiting on an explicitly
controlled promise. The audit log was empty when the aggregate rejected.
After releasing the write, the record appeared. The fixture uses no timers
or external storage.

## Application considerations

If the error handler retries or cleans up shared resources, account for
operations from the first attempt that may still be running. Use `Promise.allSettled()` when cleanup needs every operation to have finished,
and inspect the results for failures. If they support cancellation,
signal it explicitly and still account for writes that already completed.

# Promise.all() can reject before another task writes

When one operation in `Promise.all()` rejects, the caller can handle that
failure before another operation completes its write. ECMAScript uses the
aggregate promise’s reject function for each input rejection. This settles
the aggregate without stopping work that other inputs represent.

## Observed behaviour

One input failed while the audit write was waiting on an explicitly
controlled promise. The audit log was empty when the aggregate rejected.
After releasing the write, the record appeared. The fixture uses no timers
or external storage.

## Application considerations

If the error handler retries or cleans up shared resources, account for
operations from the first attempt that may still be running. Wait for every
operation when cleanup requires them to finish. If they support cancellation,
signal it explicitly and still account for writes that already completed.

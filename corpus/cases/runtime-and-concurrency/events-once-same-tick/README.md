# Sequential events.once() awaits can miss the second event

If an emitter sends `ready` and `finished` in the same synchronous batch,
`await once(emitter, "ready")` can resume after `finished` has already
been emitted. `EventEmitter.emit()` calls listeners synchronously. The
continuation of the first `await` runs after the current callback returns.

## Observed behaviour

With both events emitted in one `process.nextTick()` callback, registering
the `finished` listener after awaiting `ready` missed the notification.
The test aborts the late wait after the batch so it can assert the failure
without a wall-clock timeout. The test captured both payloads by calling `once()` for both events before
awaiting either. Creating the second promise is what attaches its listener.

## Application considerations

In wrappers around event-based APIs, register all expected event listeners
before starting an operation that can emit them together. When an operation
may fail before emitting one event, give the outstanding waits an explicit
cleanup path.

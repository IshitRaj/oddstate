# An AbortSignal does not replay abort for late listeners

When a caller hands off an already aborted signal, registering an `abort`
listener leaves that listener waiting. The DOM standard dispatches the
event when transitioning the signal to aborted, and `signal.aborted` and
`signal.reason` preserve the resulting state.

## Observed behaviour

The listener registered before `abort()` ran once. The late listener stayed
uninvoked even after a second call to `abort()`.
`signal.throwIfAborted()` threw the original reason object.

## Application considerations

When wrapping an operation to accept an `AbortSignal`, check it before
starting work, then observe future aborts for work already in progress.
This covers a cancellation that happened before your stage of a pipeline
received the signal.

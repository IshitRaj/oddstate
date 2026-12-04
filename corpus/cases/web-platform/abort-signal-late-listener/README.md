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
starting work. For example, a parser handed an already aborted signal can call
`signal.throwIfAborted()` before opening the file. Listen for later aborts
while the work is running and remove the listener when the work finishes.

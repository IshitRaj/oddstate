# An EventEmitter listener can run in a different async context

A listener registered during request `42` can see the queue worker’s context
when that worker calls `emit()`. A normal `EventEmitter` invokes listeners
synchronously, so `AsyncLocalStorage.getStore()` observes the context
active at emission. `AsyncLocalStorage.snapshot()` can run a callback in a
previously captured context.

## Observed behaviour

Both listeners received the same job result. The ordinary listener saw the
queue context, and the listener wrapped in a snapshot taken during
registration saw the request context.

## Application considerations

For logging and trace correlation, decide whether an event belongs to the
request that subscribed or to the work that emitted it. Capture context
deliberately for request-scoped callbacks on shared emitters. The test uses
the standard `EventEmitter`, whose behaviour differs from
`EventEmitterAsyncResource`.

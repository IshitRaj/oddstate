# An unref() timer alone cannot keep a Node process alive

Scheduling a final status flush with `setTimeout()` and calling `unref()` lets
an otherwise idle Node process exit before the flush runs. The timer is still
scheduled while other work keeps the event loop alive.

## Observed behaviour

The child exited successfully with and without `unref()`. Only the referenced
timer wrote the status line. The test compares child output and does not rely on
measuring the delay.

## Application considerations

Use unreferenced timers for optional maintenance. Keep a timer referenced when
its callback is required to finish the job, or start the flush directly and
wait for completion. Awaiting a promise tied to an unreferenced timer does not
keep Node alive on its own.

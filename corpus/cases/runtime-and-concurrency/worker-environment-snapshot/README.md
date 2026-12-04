# A Worker keeps the environment from when it was created

A worker created while `ODDSTATE_WORKER_MODE=draft` still reads `draft`
after the parent changes the variable to `active`. By default, Node gives the worker a copy of the parent’s environment when
`new Worker()` runs. Reading `process.env` later reads that copy.

## Observed behaviour

The parent changed the value and only then sent a message asking the worker
to read it. The worker saw the initial value, wrote `worker-only` to its
own copy and reported that value. The parent still saw `active`.

## Application considerations

For a long-lived worker pool, send configuration changes through messages
or supply configuration with each job. Node offers `SHARE_ENV` when shared
mutable environment state is intentional.

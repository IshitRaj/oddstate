# A Worker keeps the environment from when it was created

A worker created while `ODDSTATE_WORKER_MODE=draft` still reads `draft`
after the parent changes the variable to `active`. Node copies the parent
environment at construction by default. A worker can read its copy much
later, so the time of the first read is irrelevant.

## Observed behaviour

The parent changed the value and only then sent a message asking the worker
to read it. The worker saw the initial value, wrote `worker-only` to its
own copy and reported that value. The parent still saw `active`.

## Application considerations

For a long-lived worker pool, send configuration changes through messages
or supply configuration with each job. Node offers `SHARE_ENV` when shared
mutable environment state is intentional.

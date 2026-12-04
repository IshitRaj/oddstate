# Writable.write() returning false has already queued the chunk

A Writable with a two-byte `highWaterMark` can return `false` after accepting
`Q7`. The flag indicates backpressure. The sink can already have received the
chunk while its completion callback remains pending.

## Observed behaviour

The sink received `Q7` once before `write()` returned `false`. Completing the
pending write then triggered `drain` without a retry.

## Application considerations

Pause production when a write returns false, then send the next chunk after
`drain`. Resending the current chunk can duplicate an export record. When the
input is already a readable stream, `pipeline()` can manage backpressure and
propagate stream errors.

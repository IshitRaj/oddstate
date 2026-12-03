# A stream pipeline can receive bytes and still fail with premature close

A destination can receive `job=import` and then have its stream pipeline fail.
`pipeline()` checks how the streams complete. A source destroyed before readable
end can close without finishing its output.

## Observed behaviour

Both runs delivered the same prefix. The run that called `end()` completed. The
run that called `destroy()` without ending rejected with
`ERR_STREAM_PREMATURE_CLOSE`.

## Application considerations

Wait for pipeline completion before treating a partial export or upload as
finished. If consumers need atomic visibility, write to a temporary destination
and publish only after completion.

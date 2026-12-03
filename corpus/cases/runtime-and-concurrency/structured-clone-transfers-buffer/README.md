# Transferring an ArrayBuffer detaches every source view

Transferring the backing buffer of one typed array also detaches other views
of that buffer. The HTML structured clone algorithm distinguishes ordinary
copying from ownership transfer. This matters when a worker receives a
buffer that the sender was still using to read headers or track progress.

## Observed behaviour

An ordinary `structuredClone()` left both source views readable. Transferring
the same backing buffer delivered all four bytes to the clone. The original
buffer and both typed arrays reported zero bytes. An existing `DataView`
threw `TypeError` when asked to read the detached storage.

## Application considerations

Transfer a dedicated buffer when the sender is finished with every view of
it. If the sender or another consumer still needs those bytes, clone or copy
the relevant range before transfer. Node applies extra restrictions to some
pooled Buffers.

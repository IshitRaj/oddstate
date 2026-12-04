# FileHandle.readFile() starts at the current file position

After reading the four-byte `EVT1` signature using a file handle,
`handle.readFile()` can return only the bytes following the signature.
A read with `position: null` uses and advances the handle’s current
position. An explicit numeric position reads without moving that cursor.

## Observed behaviour

Reading the same signature at position `null` and at position `0` returned
the same four bytes from two fresh handles. The next `readFile()` started
after the signature in the first case and at the start of the file in the
second.

## Application considerations

When sniffing a file format before sending the whole file to a parser, use
a positioned header read such as `handle.read(buffer, 0, 4, 0)`, or reopen the
file before passing it on. A sequential read is useful
when the parser expects only the remaining bytes.

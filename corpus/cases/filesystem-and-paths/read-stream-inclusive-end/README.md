# createReadStream() treats the end offset as inclusive

For the bytes `ABCDEF`, `createReadStream()` with `start: 2, end: 4` reads
`CDE`. The file API counts both endpoints, while `Buffer.subarray(2, 4)` stops
before `E`.

## Observed behaviour

Node returned three bytes from the stream and two from the view. The range with
both offsets at 4 yielded one byte from the file and an empty view.

## Application considerations

For a non-empty range, subtract one from the exclusive slice end before passing
it to the file stream. Handle an empty slice separately.
Include a single-byte range in tests so an off-by-one conversion cannot pass
unnoticed.

# Raw DEFLATE and zlib-wrapped DEFLATE need different decoders

A raw DEFLATE stream starts with compressed blocks. A zlib stream puts a header
before those blocks and an Adler-32 checksum after them. A format description
that only says “deflate” leaves the expected framing unclear.

## Observed behaviour

Node decoded the two fixtures to the same reading using `inflateRawSync()` and
`inflateSync()` respectively. Trying to inflate raw DEFLATE as a zlib stream
produced an incorrect header error. Decoding the wrapped fixture as raw DEFLATE
also raised a data error.

## Application considerations

Check whether the protocol defines zlib framing before selecting a decoder. Keep
examples of both forms when testing imports that get data from different
producers.

# Fetch can decode a gzip body while retaining its encoded Content-Length

A gzip-compressed HTTP response can advertise `Content-Length: 51` and yield 312
decoded bytes from `response.arrayBuffer()`. Content-Length describes the
encoded representation sent in that response. Fetch handles content codings
before exposing its body.

## Observed behaviour

With Node’s offline HTTP dispatcher, the gzip response retained its encoding and
length headers while its body decoded to the same bytes as the uncompressed
control. The control’s length matched its body.

## Application considerations

A progress bar that counts decoded bytes against the encoded
`Content-Length` can go past 100%. Use an encoded-byte count if that is what
you want to measure, or show decoded bytes without a percentage when their
total is unknown. When forwarding the decoded body, remove the original
`Content-Encoding` and remove or recalculate `Content-Length`.

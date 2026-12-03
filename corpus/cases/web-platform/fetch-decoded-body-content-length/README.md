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

Keep transfer size and decoded size separate in progress indicators. When
forwarding decoded bytes, set headers that describe the bytes actually being
sent.

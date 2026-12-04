# A classic PCAP header can use either byte order

A classic PCAP file can store the snapshot length `65535` as either
`00 00 FF FF` or `FF FF 00 00`. The capture writer’s byte order determines
which bytes appear. For microsecond-resolution PCAP files, the opening magic
bytes distinguish the two orders. `A1 B2 C3 D4` marks big-endian fields
and `D4 C3 B2 A1` marks little-endian fields.

## Observed behaviour

`DataView.getUint32()` uses big-endian order when its byte-order argument
is omitted. Reading the little-endian fixture that way produced
`4294901760` at the snapshot length field. Passing the order indicated
by the magic bytes yielded the same version, snapshot length and link
type in both fixtures.

## Application considerations

Read the file’s byte order before interpreting lengths or version fields.
The two fixtures are complete empty captures with a 24-byte file header.
Readers that also support nanosecond-resolution PCAP or PCAPNG need
additional cases for those formats.

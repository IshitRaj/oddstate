# Why a PCAP reader can report a huge snapshot length

The bytes `FF FF 00 00` mean `65535` in a little-endian classic PCAP header.
Reading them in the default order with `DataView.getUint32()` gives `4294901760`
instead.

## Which byte comes first?

A PCAP file holds recorded network packets. A capture viewer reads the snapshot
length, the maximum number of bytes recorded per packet. That number occupies
four bytes starting at offset 16. Big-endian files put the most significant byte
first. Little-endian files put it last.

The first four bytes, called the magic number, tell a reader which order to use.
Run `node example.mjs` with Node.js 24+ for a microsecond-resolution header with
no packets.

```js
const header = Uint8Array.of(
  0xd4,
  0xc3,
  0xb2,
  0xa1,
  2,
  0,
  4,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  255,
  255,
  0,
  0,
  1,
  0,
  0,
  0,
);
const view = new DataView(header.buffer);
console.log(view.getUint32(16)); // 4294901760
const magic = view.getUint32(0);
if (magic !== 0xa1b2c3d4 && magic !== 0xd4c3b2a1) {
  throw new Error("Unsupported capture format");
}
const littleEndian = magic === 0xd4c3b2a1;
console.log(view.getUint32(16, littleEndian)); // 65535
```

## Read the marker before the lengths

Reading the marker as big-endian gives `0xd4c3b2a1` for this file. That reversed
marker tells the reader to pass `true` for little-endian fields. Now the two
`FF` bytes are the lowest 16 bits of the length, giving `65535`. Use the
detected order for the version and link type too. The two complete 24-byte
fixtures agree on these fields.

Check the available length and
[the byte range of a Node Buffer](https://oddstate.dev/cases/buffer-view-byte-range)
before reading a real file. Nanosecond captures have other markers, and PCAPNG
has a different layout.

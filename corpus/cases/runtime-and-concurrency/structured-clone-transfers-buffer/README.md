# Transferring an ArrayBuffer detaches every source view

Transferring an `ArrayBuffer` moves access to its bytes to the receiver. Every
typed array using the original buffer loses access, even one that only covered
the header.

## What happens to the header?

A sender wants to give a worker a message while keeping its first two bytes for
progress reports. The header and the full message share a single buffer. Listing
that buffer for transfer hands over all four bytes.

Run `node example.mjs` with Node.js 24+. `structuredClone` demonstrates the
difference without starting a worker.

```js
const bytes = Uint8Array.of(1, 2, 3, 4);
const header = bytes.subarray(0, 2);
const data = new DataView(bytes.buffer);
const saved = structuredClone(header);
console.log(header.byteLength); // 2

const buffer = bytes.buffer;
const moved = structuredClone(buffer, { transfer: [buffer] });
console.log(new Uint8Array(moved).join(",")); // 1,2,3,4
console.log(buffer.byteLength, bytes.byteLength, header.byteLength); // 0 0 0
console.log(saved.join(",")); // 1,2
try {
  data.getUint8(0);
} catch (error) {
  console.log(error.name); // TypeError
}
```

## Copy what must stay readable

An ordinary clone gives `saved` separate storage, so it still reads `1,2` after
the transfer. Transfer detaches the original buffer, meaning the original views
can no longer read it. The typed arrays report zero length and the existing
`DataView` throws when read.

Transfer a dedicated buffer when the sender has finished with all its views. To
keep just the header bytes, copy them with `Uint8Array.from(header)` before
transfer. A
[small view may have a much larger backing buffer](https://oddstate.dev/cases/buffer-view-byte-range).
Pooled Node buffers can have transfer restrictions, and shared memory follows
different rules.

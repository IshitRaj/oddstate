# Why a two-byte Buffer can expose four bytes

`payload.buffer` can include bytes before and after `payload`. A Node `Buffer`
describes a range of bytes called a view. Its `.buffer` property refers to the
entire block of memory behind that view.

## A checksum includes the header

A message in a binary file has one header byte, two data bytes and a final
marker. The importer calculates a checksum, a number used to check the data for
changes. Only the two data bytes belong in that calculation. Taking a slice
selects them, but handing only its underlying `ArrayBuffer` to another function
loses that selection.

Run `node example.mjs` with Node.js 24+. The dedicated array makes the
surrounding bytes predictable.

```js
const storage = Uint8Array.of(162, 0, 42, 255);
const frame = Buffer.from(storage.buffer);
const payload = frame.subarray(1, 3);
console.log(new Uint8Array(payload.buffer).join(",")); // 162,0,42,255
console.log(payload.join(",")); // 0,42

const view = new DataView(
  payload.buffer,
  payload.byteOffset,
  payload.byteLength,
);
console.log(view.getUint16(0, false)); // 42
const copy = Uint8Array.from(payload).buffer;
console.log(copy.byteLength); // 2
```

## Keep the starting point and the length

`byteOffset` tells the reader where the view starts. `byteLength` says how much
to read. The `DataView` uses both so that position zero now points to the first
payload byte. Reading `0, 42` in big-endian order, with the most significant
byte first, gives the number 42.

Pass the view directly when the next API accepts it. Use a copy when it needs
independent storage or a standalone `ArrayBuffer`. That matters especially when
[transferring a buffer detaches every view](https://oddstate.dev/cases/structured-clone-transfers-buffer).

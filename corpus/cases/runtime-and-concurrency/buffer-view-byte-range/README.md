# Buffer.buffer can include bytes outside a Buffer view

A two-byte payload in a four-byte frame remains backed by the whole frame
after `Buffer.subarray()`. Passing `payload.buffer` alone to another API
includes both framing bytes. A `DataView` constructed from the buffer,
`byteOffset` and `byteLength` reads only the payload.

## Observed behaviour

In Node, rebuilding a typed array from the backing buffer exposed
`[162, 0, 42, 255]`. The following view exposed only `[0, 42]` and read
those bytes as the big-endian integer `42`.

```js
const view = new DataView(
  payload.buffer,
  payload.byteOffset,
  payload.byteLength,
);
view.getUint16(0, false); // 42
```

The test uses a dedicated array so the extra bytes do not depend on how Node
pools Buffers.

## Application considerations

When sending a Buffer slice to an encoder or checksum function, pass the view
directly if the API accepts one. If the API needs a standalone `ArrayBuffer`,
copy just the view’s byte range. A full backing store can include unrelated
content.

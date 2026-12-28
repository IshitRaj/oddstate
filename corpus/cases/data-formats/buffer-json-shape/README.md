# Why JSON.stringify() turns a Node Buffer into an object

A client expects a short base64 string for a thumbnail. Instead the server sends
an object with `type` and `data` fields. JSON calls the Buffer’s own conversion
method.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { bytes: [65, 255] };
const file = Buffer.from(input.bytes);
const wire = JSON.stringify(file);
assert.equal(wire, '{"type":"Buffer","data":[65,255]}');
assert.deepEqual(Buffer.from(JSON.parse(wire)), file);
const text = file.toString("base64");
assert.equal(text, "Qf8=");
assert.deepEqual(Buffer.from(text, "base64"), file);
```

## Choose what the reader can decode

The object contains decimal byte values. Node can turn that parsed object back
into a Buffer. A reader expecting plain text has a different contract and may
reject the object outright.

For a base64 field, call `toString("base64")` on the original bytes and document
the alphabet. Test the bytes after decoding, including values above 127, so a
text conversion cannot silently damage the file.

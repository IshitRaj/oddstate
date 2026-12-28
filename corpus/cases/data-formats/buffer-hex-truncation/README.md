# Why Buffer.from() silently cuts a hex string short

A device sends `41zz42`. Node returns a buffer containing just A, even though
the end also looks like a valid byte. Decoding stopped at the first z.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { invalid: "41zz42", odd: "414", valid: "4142" };
assert.equal(Buffer.from(input.invalid, "hex").toString(), "A");
assert.equal(Buffer.from(input.odd, "hex").toString(), "A");
const pairs = /^(?:[a-f0-9]{2})+$/i;
assert.deepEqual(
  [input.invalid, input.odd, input.valid].map((s) => pairs.test(s)),
  [false, false, true],
);
assert.equal(Buffer.from(input.valid, "hex").toString(), "AB");
```

## Two digits make one byte

Each pair of hex digits encodes a byte. An invalid pair stops the conversion. A
single leftover digit cannot form a byte either, so both broken inputs give the
same one-byte result.

For a protocol that requires at least one byte and allows no separators, check
every pair before decoding. If the field must have a fixed size, check the
decoded length as well.

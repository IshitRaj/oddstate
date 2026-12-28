# Why JSON.stringify() throws on BigInt

An order ID can fit in a JavaScript BigInt and still fail when the server sends
the response. The default JSON writer has no rule for turning a BigInt into a
JSON value.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { digits: "9007199254740993" };
const id = BigInt(input.digits);
assert.throws(() => JSON.stringify({ id }), TypeError);
assert.notEqual(String(Number(id)), input.digits);
const wire = JSON.stringify({ id: id.toString() });
assert.equal(wire, '{"id":"9007199254740993"}');
assert.equal(BigInt(JSON.parse(wire).id), id);
```

## Keep the digits through the round trip

Converting to Number makes the error disappear but
[can change the ID](https://oddstate.dev/cases/json-integer-precision). The test
keeps the digits in quotes, then reads the string back as a BigInt.

Agree on the field type with the reader. If the ID is just a label, keep it as
text at both ends. That also preserves leading zeros, which a conversion to
BigInt would lose.

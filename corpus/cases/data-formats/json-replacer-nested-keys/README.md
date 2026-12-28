# Why a JSON.stringify() replacer drops nested fields

Allowing the `address` key alone produces an empty address. The same list of
names is checked again when JavaScript reaches the note and city inside it.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { city: "Depot", address: { city: "Bath", note: "Rear gate" } };
assert.equal(JSON.stringify(input, ["address"]), '{"address":{}}');
assert.equal(
  JSON.stringify(input, ["address", "city"]),
  '{"address":{"city":"Bath"},"city":"Depot"}',
);
const parcel = { address: { city: input.address.city } };
assert.equal(JSON.stringify(parcel), '{"address":{"city":"Bath"}}');
```

## Which city should appear?

Adding `city` brings back the address city. It also includes a city at the top
level. The list can select a name but has no way to distinguish two paths to
that name.

Build the response object explicitly when each level has different rules. Here
the recipient needs only the destination city. Check the whole encoded shape so
a new field with a familiar name cannot slip into the response.

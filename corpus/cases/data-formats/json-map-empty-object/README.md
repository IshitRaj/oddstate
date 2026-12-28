# Why JSON.stringify() turns a Map into {}

A stock lookup has two entries before saving and none in the JSON file. The
entries live inside the Map. They are separate from the ordinary properties that
JSON visits.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { numeric: 1, text: "1" };
const stock = new Map();
stock.set(input.numeric, 4);
stock.set(input.text, 9);
assert.equal(stock.size, 2);
assert.equal(JSON.stringify(stock), "{}");
assert.deepEqual(Object.fromEntries(stock), { 1: 9 });
const wire = JSON.stringify([...stock]);
assert.equal(wire, '[[1,4],["1",9]]');
assert.deepEqual(new Map(JSON.parse(wire)), stock);
```

## Choose a shape for the keys

Turning the Map into an object also has a cost. Both keys become the property
name `"1"`, so only the last count survives. The array of pairs keeps the number
1 and the string "1" apart.

Use pairs for distinct JSON-safe keys like these. If the keys are objects,
parsing creates fresh objects. Give them stable IDs if the reader needs to look
them up later.

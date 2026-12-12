# JSON.parse() keeps the last value for duplicate keys

`JSON.parse('{"quantity":1,"quantity":3}')` gives you `quantity: 3`. By the time
you can inspect the parsed object, the earlier quantity is gone.

## Can a checkout detect both quantities?

Suppose an order importer should reject conflicting quantities. A reviver is a
callback that can inspect or change each parsed property. Counting its visits
seems like a way to spot duplicates.

Run `node example.mjs` with Node.js 24+. Keep the input as raw JSON text.
Starting with a JavaScript object would lose the duplicate before the test even
starts.

```js
const raw = '{"quantity":1,"quantity":3}';
const seen = [];
const order = JSON.parse(raw, (key, value) => {
  if (key === "quantity") {
    seen.push(value);
  }
  return value;
});
console.log(seen.length); // 1
console.log(order.quantity); // 3
console.log(JSON.stringify(order)); // {"quantity":3}
```

## Check names while they are still separate

ECMAScript builds the object first. Both names refer to the same property, so
the later value wins. The reviver then walks the resulting object. It can
[remove a property](https://oddstate.dev/cases/json-reviver-deletes-array-slot),
but it cannot visit an overwritten one.

RFC 8259 recommends unique names. Other consumers can reject duplicates or
choose a different value. If you control the producer, check entries before
building the object. Run this separate example with the same command.

```js
function makeOrder(entries) {
  const names = new Set(entries.map(([key]) => key));
  if (names.size !== entries.length) {
    throw new Error("Repeated order field");
  }
  return Object.fromEntries(entries);
}

try {
  makeOrder([
    ["quantity", 1],
    ["quantity", 3],
  ]);
} catch (error) {
  console.log(error.message); // Repeated order field
}
```

This checks one list of string keys. For incoming JSON, use a parser that checks
decoded names within each object while reading the original text. For example,
`"quantity"` and `"\u0071uantity"` name the same property.

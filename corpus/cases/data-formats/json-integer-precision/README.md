# Why JSON.parse() changes large integer IDs

`JSON.parse("9007199254740993")` returns `9007199254740992`. At this size, two
different account IDs can become the same JavaScript number.

## Two account IDs become one lookup key

Suppose an API sends account IDs as JSON numbers. A cache that uses the parsed
IDs as keys could replace one account with another. The JSON is valid in both
cases.

Save each example separately as `example.mjs` and run `node example.mjs` with
Node.js 24+. Keep the quotes around the input. Without them JavaScript can round
the number before `JSON.parse()` runs.

```js
const first = JSON.parse("9007199254740992");
const second = JSON.parse("9007199254740993");
console.log(first === second); // true
console.log(Number.isSafeInteger(second)); // false
console.log(String(second)); // 9007199254740992
console.log(BigInt(second).toString()); // 9007199254740992
```

## Where the digits are lost

JSON records the digits as text. JavaScript reads them into a `Number`, which
stores 64 bits using the IEEE 754 binary64 format. There are only so many bits
for significant digits, so the gap between numbers grows as the numbers get
larger.

All integers from `-9007199254740991` to `9007199254740991` are safe.
[RFC 8259 describes this range](https://www.rfc-editor.org/rfc/rfc8259.html#section-6)
for JSON consumers that use binary64.

Look at the next three positive integers. JavaScript can store
`9007199254740992` and `9007199254740994` exactly. The ID ending in `3` lies
halfway between them. The rounding rule picks the lower neighbour in this
example.

Once all you have is the rounded `Number`, the original digits are lost.
Converting that value to a string or `BigInt` preserves the rounded value. If
the sender rounded before serialisation, even the original received response
text cannot recover the intended ID.

## Send identifiers as decimal strings

If you control the contract, encode large IDs as strings at the producer, before
they pass through a `Number`. Identifiers normally need equality and lookup, not
arithmetic. A string also preserves meaningful leading zeros.

```js
const account = JSON.parse('{"id":"9007199254740993"}');
console.log(account.id); // 9007199254740993
console.log(typeof account.id); // string
const exactInteger = BigInt(account.id);
console.log(exactInteger.toString()); // 9007199254740993
console.log(JSON.stringify({ id: exactInteger.toString() }));
// {"id":"9007199254740993"}
```

Check the string against the expected ID format. For exact integer arithmetic,
convert it to `BigInt`. Convert the result back to a string before sending it
because `JSON.stringify()` rejects `BigInt` by default.

## When the API must send a number

A reviver is a callback that can replace values after the initial parse. In
Node.js 24, `context.source` gives the original text of a parsed primitive such
as a number. The callback can build a `BigInt` directly from those digits.

```js
const account = JSON.parse('{"id":9007199254740993}', (key, value, context) => {
  if (key === "id" && typeof value === "number") {
    if (!/^-?\d+$/.test(context.source)) {
      throw new TypeError("Expected a decimal integer ID");
    }
    return BigInt(context.source);
  }
  return value;
});
console.log(account.id.toString()); // 9007199254740993
```

This treats every numeric field named `id` as a decimal integer. It rejects
fractions and exponent notation. A reviver that only receives `value` gets the
rounded number. Check support for the
[source text argument](https://tc39.es/ecma262/2026/multipage/structured-data.html#sec-json.parse)
on older runtimes.

Keep the fixture as raw text when testing parsers. Parsing it and writing it
back first will round the ID. Even an exact ID can change again if a
[database converts a padded string to a number](https://oddstate.dev/cases/sqlite-numeric-affinity-leading-zero).

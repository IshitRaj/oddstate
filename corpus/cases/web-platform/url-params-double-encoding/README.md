# Why URLSearchParams changes %20 to %2520

A search for red tea reaches the server as the literal text `red%20tea`. The
query builder was handed an escaped value and escaped the percent sign again.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { term: "red tea", escaped: "red%20tea" };
const query = new URLSearchParams();
query.set("q", input.escaped);
assert.equal(query.toString(), "q=red%2520tea");
assert.equal(new URLSearchParams(query.toString()).get("q"), input.escaped);
query.set("q", input.term);
assert.equal(query.toString(), "q=red+tea");
assert.equal(new URLSearchParams(query.toString()).get("q"), input.term);
```

## Count the encoding steps

The characters %20 can be data in their own right. The form encoder writes the
percent sign as %25. One decoding pass therefore restores %20. When given a real
space, the same encoder writes +.

Keep values as ordinary text until the query builder writes the URL. Avoid
decoding every result twice. Someone searching for the literal escape sequence
should still be able to find it.

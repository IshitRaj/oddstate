# Why URLSearchParams.get() misses the first parameter

A product link has a colour and a size. Passing the whole link to
`URLSearchParams` loses the colour lookup, yet a size lookup appears to work.
The first key now includes the address.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { link: "https://example.org/p?colour=red&size=M#photos" };
const raw = new URLSearchParams(input.link);
assert.equal(raw.get("colour"), null);
assert.equal(raw.get("size"), "M#photos");
const params = new URL(input.link).searchParams;
assert.equal(params.get("colour"), "red");
assert.equal(params.get("size"), "M");
```

## Separate the parts of the link

The query parser can remove a leading question mark. It does not look for one
halfway through a URL. It also reads the fragment beginning with # as part of
the last value.

Use `new URL(link).searchParams` when the input is a complete address. For a
relative link, supply a base to `new URL`. Use the standalone query parser for
text such as `?colour=red&size=M`.

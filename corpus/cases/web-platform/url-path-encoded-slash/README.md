# Why decoding a URL path can add an extra segment

The label AC/DC fits in one part of a catalogue URL as `AC%2FDC`. Decoding the
whole path first turns that slash into a second separator.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { link: "https://example.org/music/AC%2FDC" };
const { pathname } = new URL(input.link);
assert.deepEqual(decodeURIComponent(pathname).split("/"), [
  "",
  "music",
  "AC",
  "DC",
]);
assert.deepEqual(pathname.split("/").map(decodeURIComponent), [
  "",
  "music",
  "AC/DC",
]);
assert.throws(() => decodeURIComponent("%zz"), URIError);
```

## Where to split the path

The leading slash gives the first empty item. The encoded path then has two
parts, the section and the label. Decoding after the split leaves the label in
one array slot.

Use this order when the route allows slashes in a label and you still have the
encoded pathname. Check whether the router already decoded its parameters.
Handle malformed escapes before using a label, since `decodeURIComponent` can
throw.

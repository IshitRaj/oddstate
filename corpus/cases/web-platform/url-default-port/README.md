# Why URL.port is empty even when the URL says 443

A settings page reads `https://example.org:443/` and shows an empty port field.
The URL parser already knows HTTPS uses 443 by default.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = {
  explicit: "https://example.org:443/",
  implicit: "https://example.org/",
  custom: "https://example.org:8443/",
};
const address = new URL(input.explicit);
assert.equal(address.port, "");
assert.equal(address.href, input.implicit);
assert.equal(address.origin, new URL(input.implicit).origin);
assert.equal(new URL(input.custom).port, "8443");
```

## What the parser remembers

The explicit and implicit default produce the same address. The custom port 8443
stays in the URL. The `port` getter returns a string, even for a number you can
see in the address.

Compare `origin` for these HTTP or HTTPS endpoints when you care about the
scheme, host and effective port together. Keep the original input separately if
a form must remember that the user typed 443.

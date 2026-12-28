# Why path.normalize() turns https:// into https:/

Cleaning up `img/../logo.svg` with a filesystem helper can also remove a slash
from `https://`. The helper applies one set of path rules to the whole address.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";
import { posix } from "node:path";

const input = { asset: "https://example.org/img/../logo.svg" };
assert.equal(posix.normalize(input.asset), "https:/example.org/logo.svg");
assert.equal(new URL(input.asset).href, "https://example.org/logo.svg");
```

## Which slashes belong to the host?

The POSIX helper collapses the two slashes after the scheme. The URL parser
recognises the scheme and host first, then resolves the parent step within the
path.

For an absolute web address, parse it with `new URL()` and read `href`. For
relative assets, pass a base URL too and
[check the final slash of the base](https://oddstate.dev/cases/relative-url-trailing-slash).
Use filesystem helpers for local filenames.

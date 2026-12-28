# Why a Fetch GET request with a body throws a TypeError

A search fails before the server sees anything. Building a GET request with a
body throws immediately. Even an empty string creates a body.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { address: "https://example.org/search", term: "red tea" };
for (const method of ["GET", "HEAD"]) {
  assert.throws(
    () => new Request(input.address, { method, body: "" }),
    TypeError,
  );
}
const url = new URL(input.address);
url.searchParams.set("q", input.term);
const request = new Request(url);
assert.equal(request.body, null);
assert.equal(request.url, "https://example.org/search?q=red+tea");
```

## Put a read filter in the URL

Fetch checks the method while building the request. GET and HEAD cannot carry a
non-null body here. A query parameter travels as part of the address, so the
request can still have a null body.

Use query parameters for filters that belong in a shareable address. For a large
structured search, check whether the server offers a POST endpoint. Changing the
method only on the client can send the request to a different handler.

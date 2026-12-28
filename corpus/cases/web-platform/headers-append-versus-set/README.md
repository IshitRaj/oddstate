# Why Headers.append() keeps the old header value

An API client asks for JSON, then switches to plain text. Calling `append`
leaves both choices in the Accept header, even when the second call uses
lowercase letters.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { original: "application/json", next: "text/plain" };
const headers = new Headers({ Accept: input.original });
headers.append("accept", input.next);
assert.equal(headers.get("ACCEPT"), "application/json, text/plain");
headers.set("Accept", input.next);
assert.equal(headers.get("accept"), "text/plain");
```

## Add another choice or replace the list

HTTP header names ignore letter case. For Accept, `get` joins the values with a
comma and a space. The server can still see the original JSON choice. Calling
`set` leaves only the replacement.

Use append when the field accepts a list and both options should remain
available. Use set for a new preference that replaces the old one. Avoid
splitting arbitrary headers on commas, especially
[Set-Cookie](https://oddstate.dev/cases/multiple-set-cookie-headers).

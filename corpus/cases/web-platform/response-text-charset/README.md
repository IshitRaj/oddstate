# Why Response.text() ignores the charset header

A supplier sends café and declares Windows-1252 in the response header. The last
letter still comes out as `�` with `response.text()`. Fetch uses UTF-8 for this
method.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = {
  bytes: [99, 97, 102, 233],
  type: "text/plain; charset=windows-1252",
};
const bytes = Uint8Array.from(input.bytes);
const headers = { "Content-Type": input.type };
assert.equal(await new Response(bytes, { headers }).text(), "caf\uFFFD");
const raw = await new Response(bytes, { headers }).arrayBuffer();
assert.equal(new TextDecoder("windows-1252").decode(raw), "café");
```

## Why the last byte matters

In Windows-1252 the single byte E9 means é. In UTF-8 that byte starts a longer
sequence. At the end of this file the rest is missing, so the UTF-8 decoder
inserts a replacement character.

When the source encoding is known, read the bytes once and decode them with that
label. The example builds two local responses because
[a consumed body cannot be read again](https://oddstate.dev/cases/response-body-lock-versus-disturbed).

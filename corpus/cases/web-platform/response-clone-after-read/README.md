# Why Response.clone() throws after reading the body

A logger reads the raw reply, then calls `clone()` to pass a copy to the parser.
By then the body has been consumed. A clone cannot replay it.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { body: '{"ok":true}' };
const reply = new Response(input.body);
const copy = reply.clone();
assert.equal(await reply.text(), input.body);
assert.throws(() => reply.clone(), TypeError);
assert.deepEqual(await copy.json(), { ok: true });
```

## Make the copy while the body is fresh

Cloning first splits the stream into two branches. Here one branch produces the
raw text and the other parses the JSON. A reader holding a lock can also prevent
cloning before the first byte is read.

For a small response, reading once and sharing the parsed value may be simpler.
For a large stream, take care with a slow or unused branch. Data can queue there
while the other reader continues.

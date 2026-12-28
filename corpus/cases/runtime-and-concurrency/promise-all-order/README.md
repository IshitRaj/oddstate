# Why Promise.all() returns results in input order

A thumbnail finishes before the cover image. The first result of `Promise.all`
still belongs to the cover because it comes first in the input list. Here we
even create the cover promise last.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { cover: "cover", preview: "thumb" };
const finished = new Set();
const preview = Promise.resolve(input.preview).then((name) => {
  finished.add(name);
  return name;
});
const cover = preview.then(() => {
  finished.add(input.cover);
  return input.cover;
});
const files = await Promise.all([cover, preview]);
assert.deepEqual([...finished], ["thumb", "cover"]);
assert.deepEqual(files, ["cover", "thumb"]);
```

## Trace both orders

The cover waits for the thumbnail in this example, so the completion order is
fixed without a timer. Each promise has a slot in the result array. Filling the
second slot first leaves the first one reserved.

Use those positions to pair outputs with the input list. To display results as
they arrive, update the view from each completion handler and keep the item ID
with its value.

# Why JSON.stringify() throws on a circular reference

Two tasks can share a label without breaking JSON. A label that points back to
itself causes a circular structure error. The difference is whether the writer
can reach the end of each path.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { id: "blue" };
assert.equal(JSON.stringify([input, input]), '[{"id":"blue"},{"id":"blue"}]');
const label = Object.assign({}, input, { parent: input });
label.parent = label;
assert.throws(() => JSON.stringify(label), TypeError);
assert.equal(
  JSON.stringify({ id: label.id, parentId: label.parent.id }),
  '{"id":"blue","parentId":"blue"}',
);
```

## Follow one path at a time

When writing the second copy of the label, JavaScript has already finished the
first. In the separate `label` object, following `parent` leads straight back to
the object still being written. Continuing would repeat the same path forever.

For a tree with parent links, send a parent ID and let the reader resolve it. If
the data must be a tree with no cycles, validate that rule separately. Making an
object printable does not make the relationship valid.

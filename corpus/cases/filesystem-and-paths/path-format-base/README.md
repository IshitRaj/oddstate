# Why path.format() ignores a new file extension

Changing `ext` from .png to .webp can leave a converted image with its old
filename. The parsed object contains two ways to describe that name.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";
import { posix } from "node:path";

const input = { source: "/img/sky.png", extension: ".webp" };
const parts = posix.parse(input.source);
assert.equal(posix.format({ ...parts, ext: input.extension }), input.source);
const { dir, name } = parts;
assert.equal(
  posix.format({ dir, name, ext: input.extension }),
  "/img/sky.webp",
);
```

## Remove the competing field

The `base` field holds the complete filename, including .png. The `name` and
`ext` fields hold the same information in two pieces. When both forms are
present, the complete name wins.

To change the extension, pass only the directory, stem and new extension. If you
already have the whole replacement filename, pass that as `base` instead. Check
the resulting destination before writing the converted file.

# Why path.parse() loses a trailing slash

A manifest marks folders with a final slash. Parsing `/assets/icons/` and
formatting it again gives `/assets/icons`, so the folder can look like a file.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";
import { posix } from "node:path";

const input = { folder: "/assets/icons/" };
const parts = posix.parse(input.folder);
assert.equal(posix.format(parts), "/assets/icons");
assert.deepEqual(parts, posix.parse("/assets/icons"));
assert.equal(posix.normalize(input.folder), input.folder);
```

## What the fields leave out

Both spellings produce the same directory and basename. Neither field records a
separator after the last name. In contrast, POSIX normalisation keeps a trailing
separator on this path.

Store the entry kind separately if a reader needs to distinguish files from
directories. Keep the original text for an exact round trip. A trailing slash in
a manifest is a convention and cannot confirm what exists on disk.

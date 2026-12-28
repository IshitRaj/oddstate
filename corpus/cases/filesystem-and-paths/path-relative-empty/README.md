# Why path.relative() returns an empty string

A workspace picker can show a blank label for the root folder. There are zero
steps from the workspace to itself, so `path.relative()` returns zero
characters.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";
import { posix } from "node:path";

const input = { root: "/work", folder: "/work/src/.." };
const label = posix.relative(input.root, input.folder);
assert.equal(label, "");
assert.equal(label || ".", ".");
assert.equal(posix.relative(input.root, "/work/src"), "src");
```

## Give the root a label

The two inputs have different spellings. Resolving `src/..` takes the path back
to the workspace. No filesystem lookup is involved, so this comparison alone
cannot tell you whether two links point at the same file.

Use `.` for a display relative to the workspace. When passing it to another
program, make sure that program runs from the same base directory. Otherwise the
dot will refer to its working directory.

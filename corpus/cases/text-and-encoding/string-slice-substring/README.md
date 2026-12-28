# Why slice() and substring() give different results for -1

A filename with no extension gives `-1` from `lastIndexOf(".")`. Feeding it
straight to `slice` returns the last letter. Feeding it to `substring` returns
the entire name.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { bare: "notes", file: "notes.md" };
const dot = input.bare.lastIndexOf(".");
assert.equal(dot, -1);
assert.equal(input.bare.slice(dot), "s");
assert.equal(input.bare.substring(dot), "notes");
assert.equal(input.bare.substring(3, 1), "ot");
const start = input.file.lastIndexOf(".");
assert.ok(start >= 0);
assert.equal(input.file.slice(start), ".md");
```

## What does minus one mean here?

For the search method, minus one means the dot was absent. For slice it means
one position before the end. For substring it becomes zero. Substring also swaps
its bounds when the end comes first.

Handle a failed search before using its result as a position. When working with
actual file paths,
[check how path.extname treats dotfiles](https://oddstate.dev/cases/path-extname-dotfiles)
before writing your own extension rules.

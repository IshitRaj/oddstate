# Why a JavaScript regex with m still stops at a newline

A pattern meant to extract a note works until someone presses Enter. Adding `m`
still leaves the second line out of reach because that flag only changes the
anchors.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { note: "[first\nsecond]" };
assert.equal(/\[.*\]/m.test(input.note), false);
assert.equal(/^second/m.test(input.note), true);
assert.equal(/\[.*\]/s.test(input.note), true);
```

## Two meanings of multiple lines

With `m`, the start anchor can match at the start of the second line. The dot
still stops at a newline. With `s` the dot can consume the break, so the match
reaches the closing bracket.

Choose the flag for the boundary you want. For a single marked block like this
one, use dotAll. For a list of records that each start on their own line,
multiline anchors may be enough.

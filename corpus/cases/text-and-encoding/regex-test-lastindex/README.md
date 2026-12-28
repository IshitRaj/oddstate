# Why JavaScript RegExp.test() alternates true and false

Two identical tickets pass through the same validator. The first passes and the
second fails. The `g` flag tells the pattern to remember where its last match
ended.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { ticket: "1842" };
const pattern = /^\d+$/g;
assert.equal(pattern.test(input.ticket), true);
assert.equal(pattern.lastIndex, 4);
assert.equal(pattern.test(input.ticket), false);
assert.equal(pattern.lastIndex, 0);
assert.equal(pattern.test(input.ticket), true);
const valid = /^\d+$/;
assert.ok(valid.test(input.ticket) && valid.test(input.ticket));
```

## Watch the starting position

The first match ends at position 4. The next search starts there, where no
digits remain. That failure resets `lastIndex` to zero, so a third call
succeeds.

For independent yes or no checks, leave off the global and sticky flags. Keep a
moving position when scanning one long string for successive matches, and reset
it before switching inputs.

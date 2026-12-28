# Why Promise.finally() can hide the original error

An import fails, yet the caller sees only a message about closing a file. The
cleanup callback threw a second error. That error became the rejection of the
promise returned by `finally`.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { work: "Import failed", cleanup: "Close failed" };
const failed = Promise.reject(new Error(input.work));
await assert.rejects(
  failed.finally(() => "closed"),
  /Import failed/,
);
await assert.rejects(
  failed.finally(() => {
    throw new Error(input.cleanup);
  }),
  /Close failed/,
);
await assert.rejects(
  Promise.resolve("saved").finally(() =>
    Promise.reject(new Error(input.cleanup)),
  ),
  /Close failed/,
);
```

## Which error reaches the caller?

Returning an ordinary value from finally leaves the earlier rejection in place.
Throwing inside the callback creates a new rejection instead. A rejected promise
returned by the callback has the same effect.

If cleanup failure makes a success unusable, letting it reach the caller can be
appropriate. If both failures matter, capture both errors explicitly and report
them together. Keep the original failure available for diagnosis.

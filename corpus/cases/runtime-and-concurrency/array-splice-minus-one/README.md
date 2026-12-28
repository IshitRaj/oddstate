# Why splice() deletes the last item after a failed search

A second request to remove an old job can delete the newest job instead. The
search returns minus one, which is a valid position for `splice`.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { queue: ["A", "B"], missing: "Z" };
const queue = [...input.queue];
const index = queue.indexOf(input.missing);
assert.equal(index, -1);
assert.deepEqual(queue.splice(index, 1), ["B"]);
const safe = [...input.queue];
if (index >= 0) {
  safe.splice(index, 1);
}
assert.deepEqual(safe, ["A", "B"]);
```

## Check the search result before deleting

For a non-empty list, minus one means the last slot when counting backwards. The
first call therefore removes B. Checking for a non-negative index keeps the list
unchanged on a missing ID.

Use the guard if a repeated removal should do nothing. If the missing ID means
the caller has stale data, report it instead. When IDs can repeat, decide
whether to remove the first match or all of them.

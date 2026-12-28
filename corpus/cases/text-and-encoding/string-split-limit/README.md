# Why split() with a limit drops the rest of the string

Reading `filter=team=blue` with a two-part split leaves the filter set to team.
The final `=blue` disappears. The limit caps the number of results.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { setting: "filter=team=blue", incomplete: "filter" };
assert.deepEqual(input.setting.split("=", 2), ["filter", "team"]);
const index = input.setting.indexOf("=");
assert.ok(index >= 0);
assert.equal(input.setting.slice(index + 1), "team=blue");
assert.equal(input.incomplete.indexOf("="), -1);
```

## Find just the first separator

The first equals sign ends the name. A second one ends the next piece, and the
array is already full. Slicing from just after the first separator keeps the
whole value.

Check for a missing separator before slicing. Here an empty value after an
equals sign is allowed, while a line with no equals sign is incomplete. More
complex quoting rules need a parser for that format.

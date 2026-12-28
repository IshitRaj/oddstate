# Why JSON.parse() rejects a trailing comma

A list that works when pasted into a JavaScript file can fail in a JSON settings
file. After the comma in `[1,2,]`, the JSON reader expects a third value and
finds a closing bracket.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { broken: "[1,2,]", label: '["sale,]"]' };
assert.throws(() => JSON.parse(input.broken), SyntaxError);
assert.deepEqual(JSON.parse(input.label), ["sale,]"]);
const saved = JSON.stringify([1, 2]);
assert.equal(saved, "[1,2]");
assert.deepEqual(JSON.parse(saved), [1, 2]);
```

## Why a text replacement is risky

In the second input, the comma and bracket are part of a quoted label. Removing
every comma before a bracket would change the label while leaving a file that
still parses.

If you write the file, build a value and let a JSON writer add the separators.
For an incoming file, report the syntax error to its author. Use a parser for a
different format only when the file contract allows those extra rules.

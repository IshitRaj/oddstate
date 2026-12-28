# Why JavaScript split() keeps the separators

A three-name guest list becomes five array entries when split with `/(,|;)/`.
The comma and semicolon each get their own slot.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { names: "Ada,Bo;Cy" };
assert.deepEqual(input.names.split(/(,|;)/), ["Ada", ",", "Bo", ";", "Cy"]);
assert.deepEqual(input.names.split(/(?:,|;)/), ["Ada", "Bo", "Cy"]);
assert.deepEqual(input.names.split(/[,;]/), ["Ada", "Bo", "Cy"]);
```

## Parentheses can save a match

A capturing group remembers the part of the separator it matched. JavaScript
inserts those saved parts after the preceding text. The `?:` prefix groups
alternatives without saving them.

For single-character choices, a character class such as `[,;]` is simpler still.
Keep captures if a later step needs to rebuild the original punctuation. For
quoted CSV fields,
[use a CSV parser](https://oddstate.dev/cases/csv-quoted-newline).

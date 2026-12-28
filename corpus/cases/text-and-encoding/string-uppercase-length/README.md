# Why uppercasing a word can change its length

A search fails to highlight the 8 in `Straße 8` after converting the label to
uppercase. The letter ß becomes two letters, so the number moves one position
to the right.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { label: "Straße 8" };
const upper = input.label.toUpperCase();
assert.equal(upper, "STRASSE 8");
assert.equal(input.label.indexOf("8"), 7);
assert.equal(upper.indexOf("8"), 8);
assert.equal(input.label.slice(upper.indexOf("8")), "");
```

## Which string owns the index?

In the original text the 8 is at index 7. In `STRASSE 8` it is at index 8. Using
that second index on the original starts beyond its last character.

Keep the text you display. If you search a transformed copy, track how the
matched range maps back to the original or use a search method that returns
original positions. Include a length-changing example in highlight tests.

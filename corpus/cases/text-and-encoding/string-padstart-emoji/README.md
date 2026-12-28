# How padStart() can split an emoji in half

A badge needs one star before the digit 7. Asking `padStart` for a length of two
leaves room for only half of 🌟. The result can display a replacement symbol.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { badge: "7", star: "🌟" };
const padded = input.badge.padStart(2, input.star);
assert.equal(padded.length, 2);
assert.throws(() => encodeURIComponent(padded), URIError);
const badge = input.star.repeat(1) + input.badge;
assert.equal(badge, "🌟7");
assert.doesNotThrow(() => encodeURIComponent(badge));
```

## Count what you want to repeat

The star occupies two UTF-16 units. The digit already occupies one, so the
padding operation copies just the first unit of the star. The resulting string
[fails URI encoding](https://oddstate.dev/cases/uri-encoding-lone-surrogate).

For a fixed number of decorations, repeat the whole symbol and then add the
label. For a width measured in
[visible characters](https://oddstate.dev/cases/emoji-grapheme-length), count
grapheme clusters first. A character count alone cannot predict pixel width.

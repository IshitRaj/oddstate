# Why a JavaScript Map can miss a key that looks identical

A `Map` can store `café` and still miss a lookup that looks identical. One
spelling uses a single code point for `é`. The other uses two, an `e` followed
by a combining acute accent.

## A menu item with two keys

Suppose a menu import uses one spelling and a search box supplies the other.
Unicode calls these spellings canonically equivalent because they represent the
same text. JavaScript compares the actual string contents when looking up a key.

Run `node example.mjs` with Node.js 24+. The escapes show which code points each
source sent.

```js
const composed = "caf\u00e9";
const separate = "cafe\u0301";
const menu = new Map([[composed, "drink"]]);
console.log(composed.length, separate.length); // 4 5
console.log(menu.has(separate)); // false

const key = (text) => text.normalize("NFC");
const index = new Map([[key(composed), "drink"]]);
console.log(index.get(key(separate))); // drink
console.log("ﬃ".normalize("NFC") === "ffi"); // false
console.log("ﬃ".normalize("NFKC") === "ffi"); // true
```

## Normalise both sides of the lookup

Unicode Normalisation Form C (NFC) gives the two spellings a common
representation. Apply it to both writes and searches if the index should treat
them as one. Keep the original text for display. When converting an existing
index, check for keys that will merge before overwriting anything.

NFC still keeps the ligature `ﬃ`, a single symbol, distinct from the three
letters `ffi`. Compatibility normalisation (NFKC) maps both to `ffi`. Use it
only if the application wants that broader match. Neither choice settles
[how to compare uppercase and lowercase letters](https://oddstate.dev/cases/turkish-locale-lowercase).

# JavaScript string length can undercount UTF-8 bytes

`"cafe"` and `"café"` both have JavaScript length four. In UTF-8 the second word
takes five bytes, so only the first fits in a four-byte field.

## Will the label fit?

A label editor might allow four characters while an export format reserves four
bytes. JavaScript's `length` counts UTF-16 code units, the pieces used to
represent a string. The character `é` uses one code unit here and two UTF-8
bytes. That is why the string length differs from the byte count.

Run `node example.mjs` with Node.js 24+.

```js
const encoder = new TextEncoder();
const size = (text) => encoder.encode(text).byteLength;
for (const label of ["cafe", "café", "漢字", "💡"]) {
  const bytes = size(label);
  console.log(label, label.length, bytes, bytes <= 4);
}
// cafe 4 4 true
// café 4 5 false
// 漢字 2 6 false
// 💡 2 4 true

const body = JSON.stringify({ label: "cafe" });
console.log(size(body)); // 16
```

## Measure what will actually be sent

The two Chinese characters take three bytes each. The bulb uses a pair of UTF-16
units and exactly four UTF-8 bytes. A fixed multiplier based on JavaScript
length would give the same estimate for both.

The value `cafe` fits in four bytes. The full JSON object takes 16 once you
include the field name and punctuation. If the server limits request size,
encode the whole serialised body. If you need to fill a fixed buffer,
[encodeInto can stop before a character splits](https://oddstate.dev/cases/textencoder-encodeinto-partial-scalar).
For a limit on what readers see,
[count grapheme clusters](https://oddstate.dev/cases/emoji-grapheme-length).

# Why TextEncoder.encodeInto() can leave bytes unused

`TextEncoder.encodeInto()` writes only `A` when given `A💡Z` and four bytes of
space. The bulb needs four bytes of its own. The encoder leaves the remaining
three bytes untouched.

## How far did the encoder get?

A writer filling fixed-size blocks needs two offsets to resume after each send.
`read` counts UTF-16 code units consumed from the JavaScript string. `written`
counts output bytes. The bulb occupies two of those input units and four UTF-8
bytes.

Run `node example.mjs` with Node.js 24+. Filling each block with `255` makes
unused space visible.

```js
const encoder = new TextEncoder();
const input = "A💡Z";
for (const size of [4, 5, 6]) {
  const block = new Uint8Array(size).fill(255);
  const { read, written } = encoder.encodeInto(input, block);
  console.log(read, written, block.join(","));
  console.log(JSON.stringify(input.slice(read)));
}
// 1 1 65,255,255,255
// "💡Z"
// 3 5 65,240,159,146,161
// "Z"
// 4 6 65,240,159,146,161,90
// ""
```

## Resume from the input count

Send only `block.subarray(0, written)`. Continue with `input.slice(read)`. Using
`written` for both would skip the final `Z` after the five-byte block.

If `read` is zero while text remains, retry with enough space for the next code
point. At most four bytes are needed to encode one Unicode code point in valid
UTF-8. A
[visible character can contain several code points](https://oddstate.dev/cases/emoji-grapheme-length),
so display truncation needs its own rule.

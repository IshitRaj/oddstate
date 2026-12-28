# Why TextDecoder keeps the BOM with ignoreBOM set to true

A default UTF-8 `TextDecoder` removes a leading byte order mark (BOM). With
`ignoreBOM: true` it keeps the mark as `U+FEFF`, which can make `JSON.parse()`
reject otherwise identical text.

## Why a JSON import reports an unexpected token

An importer receives two files containing `{"total":1}`. One starts directly
with `{`. The other starts with the three bytes `EF BB BF`, a UTF-8 signature.
The difference can be invisible in an editor.

Run `node example.mjs` with Node.js 24+.

```js
const plain = new TextEncoder().encode('{"total":1}');
const marked = Uint8Array.of(0xef, 0xbb, 0xbf, ...plain);
const decoder = new TextDecoder();
console.log(decoder.decode(plain) === decoder.decode(marked)); // true
console.log(JSON.parse(decoder.decode(marked)).total); // 1

const keep = new TextDecoder("utf-8", { ignoreBOM: true });
const text = keep.decode(marked);
console.log(text.codePointAt(0).toString(16)); // feff
try {
  JSON.parse(text);
} catch (error) {
  console.log(error.name); // SyntaxError
}
```

## What does the option ignore?

`ignoreBOM: true` tells the decoder to ignore the mark’s special role as a
signature. The decoder then returns the character as ordinary text. JavaScript's
JSON parser encounters it before the opening brace and fails. The default
decoder instead consumes the leading signature before the parser sees it.

RFC 8259 requires senders to omit the BOM from network JSON and allows parsers
to ignore it on input. Use the default decoder to accept either fixture, or
inspect the original bytes first if the contract forbids a signature. Keep those
bytes for checksums.
[Trimming decoded text](https://oddstate.dev/cases/trim-versus-unicode-white-space)
can also remove unrelated characters.

# Why TextDecoder can lose a UTF-8 character split across chunks

Decoding two chunks separately can turn `A💡B` into `A���B` even when all the
UTF-8 bytes arrived. Use one `TextDecoder` with `stream: true` and finish with
an empty `decode()` call.

## A valid message split in the middle

A log reader receives `41 F0 9F` and then `92 A1 42 0A`. The final `0A` is a
line feed. The bulb uses four bytes, `F0 9F 92 A1`. A network or file read can
stop halfway through that sequence.

Run `node example.mjs` with Node.js 24+. The arrays contain the same bytes as
the two fixtures.

```js
const first = Uint8Array.of(0x41, 0xf0, 0x9f);
const second = Uint8Array.of(0x92, 0xa1, 0x42, 0x0a);
const separate = new TextDecoder();
console.log(JSON.stringify(separate.decode(first))); // "A�"
console.log(JSON.stringify(separate.decode(second))); // "��B\n"

function decodeChunks(chunks) {
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let text = "";
  for (const chunk of chunks) {
    text += decoder.decode(chunk, { stream: true });
  }
  return text + decoder.decode();
}

console.log(JSON.stringify(decodeChunks([first, second]))); // "A💡B\n"
try {
  decodeChunks([first]);
} catch (error) {
  console.log(error.name); // TypeError
}
```

## Tell the decoder when the input really ends

By default each call treats its input as complete. The unfinished sequence
becomes a replacement character (`U+FFFD`), and the next two bytes arrive
without a valid start. Streaming lets the decoder hold those first bytes until
the rest arrive.

The final `decode()` tells the decoder there are no more bytes. With
`fatal: true`, stopping after the first chunk raises `TypeError` at that point.
Default replacement mode can suit a preview where some text is better than none.
Use a separate decoder for each independent stream. Even when the writer
[fills each block with complete UTF-8 sequences](https://oddstate.dev/cases/textencoder-encodeinto-partial-scalar),
the reader can receive different chunk boundaries.

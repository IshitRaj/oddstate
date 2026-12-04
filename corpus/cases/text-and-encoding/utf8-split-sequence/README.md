# TextDecoder can corrupt UTF-8 decoded chunk by chunk

`TextDecoder` produces replacement characters (`U+FFFD`) when it decodes
`41 F0 9F` and `92 A1 42 0A` separately. Together the chunks contain valid UTF-8
for `A💡B` followed by a line feed. The first chunk ends partway through the
four-byte encoding of `💡` and the second starts with its continuation bytes.

## Observed behaviour

In Node, independent decodes produced `A�` and `��B` followed by a line feed.
A streaming decoder remembers the incomplete character between calls.

```js
function decodeChunks(chunks) {
  const utf8 = new TextDecoder();
  const mode = { stream: true };
  let text = "";

  for (const chunk of chunks) {
    text += utf8.decode(chunk, mode);
  }

  return text + utf8.decode();
}
```

With the two fixture chunks, this returns `"A💡B\n"`. The last call flushes any
remaining input. In fatal mode, flushing after only the first chunk threw
`TypeError`.

## Application considerations

Use one decoder per byte stream and flush it at the end. Choose fatal mode when
malformed or truncated input must be rejected. Replacement mode can keep a
display readable when best-effort decoding is appropriate.

# TextDecoder can corrupt UTF-8 decoded chunk by chunk

`TextDecoder` produces replacement characters (`U+FFFD`) when it decodes
`41 F0 9F` and `92 A1 42 0A` separately. Together the chunks contain valid UTF-8
for `A💡B` followed by a line feed. The first chunk ends partway through the
four-byte encoding of `💡` and the second starts with its continuation bytes.

## Observed behaviour

In Node, independent decodes produced `A�` and `��B` followed by a line feed.
Passing `{ stream: true }` for each chunk on one decoder preserved the
character. A final empty `decode()` call flushed the decoder. In fatal mode,
flushing after only the first chunk threw `TypeError`.

## Application considerations

Use one decoder per byte stream and flush it at the end. Choose fatal mode when
malformed or truncated input must be rejected. Replacement mode can keep a
display readable when best-effort decoding is appropriate.

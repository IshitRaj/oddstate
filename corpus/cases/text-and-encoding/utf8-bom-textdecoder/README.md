# TextDecoder strips a leading UTF-8 BOM by default

When the bytes `EF BB BF` precede `{"total":1}`, a default UTF-8 `TextDecoder`
returns the JSON text without the byte order mark (BOM). The Encoding Standard
skips the leading mark by default. Setting `ignoreBOM: true` bypasses that
special handling and retains `U+FEFF`.

## Observed behaviour

In Node, the default decoder produced identical text for both binary fixtures,
and `JSON.parse()` accepted it. With `ignoreBOM: true`, the fixture with a BOM
decoded to a string beginning with `U+FEFF`. `JSON.parse()` rejected that string
with an unexpected token error at the leading mark.

## Application considerations

Decide whether an importer accepts a leading BOM. The option name can be
confusing. `ignoreBOM: true` ignores the mark’s special role and returns it as
part of the decoded text. RFC 8259 says JSON sent over a
network must omit it and permits parsers to ignore it on input. If the original
bytes matter, for example when comparing checksums, keep them alongside the
decoded text.

# JSON.parse can round large integer IDs

`JSON.parse("9007199254740993")` returns `9007199254740992`. The result is
exactly representable as a JavaScript `Number`, but it is outside the safe
integer range. RFC 8259 identifies the inclusive range from `−(2^53−1)` to
`2^53−1` in which binary64 implementations agree exactly on integer values.

## Observed behaviour

In Node, the unquoted integers `9007199254740992` and `9007199254740993` parsed
to the same number. The quoted value `"9007199254740993"` preserved every digit.
Use the raw input fixture when testing a parser so it receives the original
literals.

## Application considerations

If identifiers can exceed the safe integer range, agree on decimal strings in
the wire format. Converting an already parsed number to a string preserves the
rounded value. Other JSON parsers may use a number representation that preserves
larger integers.

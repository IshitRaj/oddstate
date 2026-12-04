# JSON.parse can round large integer IDs

`JSON.parse("9007199254740993")` returns `9007199254740992`. A JavaScript
`Number` has enough precision for every integer through `2^53 - 1` in
magnitude. At `2^53`, the gap to the next representable number is two,
so the next integer rounds to a neighbour. RFC 8259 identifies the safe
integer range as the interoperable range for binary64 JSON parsers.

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

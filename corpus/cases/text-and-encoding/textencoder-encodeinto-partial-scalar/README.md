# TextEncoder.encodeInto() stops before splitting a UTF-8 character

Encoding `A💡Z` into four bytes writes only `A`. The next character needs four
UTF-8 bytes and has three available. `encodeInto()` stops before that character
and reports one UTF-16 code unit read.

## Observed behaviour

The fixture tries three destination sizes for `A💡Z`.

- 4 bytes: writes `A` and reports `{ read: 1, written: 1 }`.
- 5 bytes: writes `A💡` and reports `{ read: 3, written: 5 }`.
- 6 bytes: writes `A💡Z` and reports `{ read: 4, written: 6 }`.

The unused bytes in the four-byte destination kept their original fill value.

## Application considerations

Resume from the reported `read` offset into the JavaScript string and advance
the output cursor by `written`. Ensure a refill can fit the next character when
no input was consumed.

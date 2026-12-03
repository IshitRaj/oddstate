# TextEncoder.encodeInto() stops before splitting a UTF-8 character

Encoding `A💡Z` into four bytes writes only `A`. The next character needs four
UTF-8 bytes and has three available. `encodeInto()` stops before that character
and reports one UTF-16 code unit read.

## Observed behaviour

At capacity five, the encoder consumed `A💡`, a total of three UTF-16 code
units, and wrote five bytes. At capacity six it wrote the final `Z` as well. The
sentinel fill made untouched bytes visible in the four-byte result.

## Application considerations

Resume from the reported `read` offset into the JavaScript string and advance
the output cursor by `written`. Ensure a refill can fit the next character when
no input was consumed.

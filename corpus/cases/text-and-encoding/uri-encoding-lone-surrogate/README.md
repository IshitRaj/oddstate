# URI APIs handle a lone UTF-16 surrogate differently

A string containing only the UTF-16 code unit `0xD800` has no corresponding
Unicode scalar value. `encodeURIComponent()` rejects it. The `URLSearchParams`
interface uses Web IDL’s `USVString` conversion, which repairs malformed UTF-16
by substituting the replacement character U+FFFD.

## Observed behaviour

Both APIs encoded the valid light bulb surrogate pair identically. For the lone
surrogate, `encodeURIComponent()` threw `URIError` and `URLSearchParams`
produced `q=%EF%BF%BD`.

## Application considerations

Choose whether to reject or repair ill-formed UTF-16 before using text as an
identifier or query parameter. A lossy conversion can change a value silently as
it goes into a URL.

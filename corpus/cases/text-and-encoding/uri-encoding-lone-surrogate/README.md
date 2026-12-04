# URI APIs handle a lone UTF-16 surrogate differently

JavaScript can hold a UTF-16 string containing only `0xD800`. This code unit
is a high surrogate and needs a matching low surrogate to encode a Unicode
character. `encodeURIComponent()` rejects an unpaired surrogate. The `URLSearchParams`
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

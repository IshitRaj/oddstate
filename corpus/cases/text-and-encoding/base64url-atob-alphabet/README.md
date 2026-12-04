# Buffer accepts base64url characters that atob() rejects

The bytes `FB FF` encode as `+/8=` in standard Base64 and as `-_8` in unpadded
Base64url. Node’s `Buffer.from()` accepts the URL-safe alphabet even when asked
to decode `"base64"`. In that alphabet, `-` replaces `+` and `_` replaces `/`.
`atob()` accepts the unpadded standard form `+/8` but rejects `-_8`.

## Observed behaviour

Both decoders read the standard strings, including the unpadded control. Only
Buffer decoded the URL-safe fixture. `atob()` threw `InvalidCharacterError` for
that variant.

## Application considerations

Identify the alphabet required by an interchange format before validating or
decoding it. Node Buffer’s success alone does not establish interoperability
with a consumer using `atob()`.

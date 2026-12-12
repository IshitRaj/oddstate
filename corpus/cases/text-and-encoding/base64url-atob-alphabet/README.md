# Buffer accepts base64url characters that atob() rejects

Node’s `Buffer.from("-_8", "base64")` decodes the bytes `FB FF`, but
`atob("-_8")` throws `InvalidCharacterError`. The two decoders accept different
alphabets.

## Is the missing padding to blame?

An export uses a short Base64url reference in a link. A Node importer reads it
successfully, but a preview using `atob` fails. Base64 represents binary data
with text. The URL-safe version uses `-` and `_` in place of `+` and `/`. Some
formats also omit the `=` padding at the end. Try changing one thing at a time.

Run `node example.mjs` with Node.js 24+ to compare the same bytes in both
alphabets.

```js
for (const text of ["+/8=", "+/8", "-_8"]) {
  console.log(Buffer.from(text, "base64").toString("hex"));
  try {
    console.log(atob(text).length);
  } catch (error) {
    console.log(error.name);
  }
}
// fbff
// 2
// fbff
// 2
// fbff
// InvalidCharacterError

const bytes = Buffer.from("-_8", "base64url");
console.log(bytes.toString("base64")); // +/8=
```

## Agree on the spelling

Both decoders accept `+/8=` and `+/8`. The output `fbff` shows the two bytes in
hexadecimal, and `2` is the length of the binary string returned by `atob`.
Adding padding alone cannot change the URL-safe characters. For a known
Base64url input, explicitly decode that format and encode standard Base64 if the
receiver expects it.

Node accepts more than one spelling, so successful decoding alone does not
validate a protocol's alphabet or padding rules. In a query string,
[a literal plus can also become a space](https://oddstate.dev/cases/form-query-repeated-keys).

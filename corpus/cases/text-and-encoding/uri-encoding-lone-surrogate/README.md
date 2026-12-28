# Why encodeURIComponent() throws URIError on a cut emoji

`encodeURIComponent` throws `URIError` for a lone UTF-16 surrogate.
`URLSearchParams` replaces it with `U+FFFD`, the replacement character, and
produces `q=%EF%BF%BD`.

## Half a bulb in a search box

A search field might shorten a string with `slice(0, 1)` to keep only its first
character. The bulb `💡` needs two UTF-16 units called a surrogate pair. Taking
only the first leaves a high surrogate with no matching low surrogate. The
bulb starts with `0xD83D`. The fixture also tests `0xD800` on its own. Both
produce the same error when left unpaired.

Run `node example.mjs` with Node.js 24+.

```js
const bulb = "💡";
const cut = bulb.slice(0, 1);
console.log(cut.isWellFormed()); // false
try {
  encodeURIComponent(cut);
} catch (error) {
  console.log(error.name); // URIError
}
console.log(new URLSearchParams({ q: cut }).toString()); // q=%EF%BF%BD
console.log(encodeURIComponent(cut.toWellFormed())); // %EF%BF%BD
console.log(encodeURIComponent(bulb)); // %F0%9F%92%A1
console.log(new URLSearchParams({ q: bulb }).toString()); // q=%F0%9F%92%A1
```

## Reject the input or repair it deliberately

JavaScript can hold the unmatched unit in a string. `URLSearchParams` first
replaces any unpaired surrogate with `U+FFFD`. The bytes `EF BF BD` are the
UTF-8 encoding of that replacement. Decoding the query gives `�`. The original
bulb cannot be recovered.

Check `isWellFormed()` before accepting identifiers that must round-trip. For
best-effort display, `toWellFormed()` makes the replacement explicit. To prevent
the cut in a user-facing field,
[truncate at a visible character boundary](https://oddstate.dev/cases/emoji-grapheme-length).

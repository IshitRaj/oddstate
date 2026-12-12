# Why trim() and Unicode White_Space disagree about blank text

JavaScript’s `trim()` leaves `U+0085` (NEXT LINE) at the edge of a string. A
regular expression using Unicode’s `White_Space` property removes it. For
`U+FEFF` (the byte order mark), the two rules reverse.

## Is this field blank?

Suppose a form rejects empty labels after trimming, but an importer removes
Unicode whitespace before saving them. A label containing only NEXT LINE passes
the first check and then disappears.

Run `node example.mjs` with Node.js 24+. The escapes make each invisible
character explicit. Each line prints the lengths left by the two rules.

```js
function trimUnicode(text) {
  return text.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, "");
}

for (const field of ["\u0085", "\uFEFF", "\u00A0"]) {
  console.log(field.trim().length, trimUnicode(field).length);
}
// 1 0
// 0 1
// 0 0
console.log(trimUnicode("\u0085A B\u0085")); // A B
```

## Use one definition at both ends

JavaScript `trim` uses the whitespace and line terminators defined by
ECMAScript. The expression uses a Unicode property, a list of characters
assigned a particular meaning. `^` and `$` restrict removal to the start and
end, which leaves the space in `A B` intact. Both rules remove non-breaking
space, `U+00A0`, so testing that character alone hides the difference.

Apply the rule required by the input format before validating and storing the
field. A mark at the start of a file may already have been removed during
decoding. If two visible labels still fail to match after trimming, check
[whether they use the same Unicode spelling](https://oddstate.dev/cases/unicode-normalized-keys).

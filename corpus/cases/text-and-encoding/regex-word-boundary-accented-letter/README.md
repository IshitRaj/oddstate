# A JavaScript regex word boundary can miss an accented word

`/\bcafé\b/u` misses `café,` in JavaScript. The final `é` and the comma both
count as non-word characters for this expression, so there is no regex word
boundary between them.

## Searching a directory for café

A directory search should find `café` on its own and skip the plural `cafés`.
Adding `\b` at both ends seems promising, especially since the same approach
works for `cafe`.

Run `node example.mjs` with Node.js 24+ and English word segmentation data.

```js
const line = "Check café, then read cafe.";
console.log(/café/u.test(line)); // true
console.log(/\bcafé\b/u.test(line)); // false
console.log(/\bcafe\b/u.test(line)); // true
console.log(/\bcafé\b/u.test("cafés")); // true

const segmenter = new Intl.Segmenter("en", { granularity: "word" });
const words = [...segmenter.segment(line)]
  .filter((part) => part.isWordLike)
  .map((part) => part.segment);
console.log(words.includes("café"), words.includes("cafe")); // true true
```

## Decide where a word ends

Here `\b` tests for a change between a word character and a non-word character.
The word characters in this pattern are ASCII letters, digits and underscore.
The Unicode `u` flag alone does not extend that set to every letter. An ASCII
`e` followed by a full stop does cross the boundary. So does `é` followed by
`s`, which explains the unwanted match inside `cafés`.

For prose, `Intl.Segmenter` splits text using language-aware rules. Choose the
text's locale and test punctuation relevant to your content. Matching the
resulting strings exactly still distinguishes accents and
[different Unicode spellings of the same word](https://oddstate.dev/cases/unicode-normalized-keys).

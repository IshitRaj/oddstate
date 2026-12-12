# Why one emoji has a JavaScript length of 7

`"👩🏽‍💻".length` is `7` because JavaScript counts UTF-16 code units. The same
string contains four Unicode code points, one grapheme cluster and 15 UTF-8
bytes. Each count answers a different question.

## A label limit that splits an emoji

Suppose a profile editor allows one visible character in an avatar label.
Checking `.length` would reject this emoji. Cutting it with `slice(0, 1)` keeps
only half of the first surrogate pair. Those two UTF-16 units together represent
the woman in this emoji.

Save each example separately as `example.mjs` and run `node example.mjs` with
Node.js 24+. These examples use English grapheme segmentation.

```js
const label = "👩🏽‍💻";
console.log(label.length); // 7 code units
console.log([...label].length); // 4 code points
console.log(new TextEncoder().encode(label).length); // 15 UTF-8 bytes
console.log(label.slice(0, 1).isWellFormed()); // false
```

## What the four measurements mean

A code unit is one 16-bit unit in JavaScript's UTF-16 string representation. A
code point is a number assigned to a position in the Unicode standard. For
example, the laptop is `U+1F4BB`. Some code points need two UTF-16 code units.
Spreading a string with `...` iterates by code point, so it avoids splitting
those pairs but can still split a joined emoji.

Here the woman, skin tone modifier and laptop each need two code units. The
zero-width joiner needs one. Together they make seven code units and four code
points. The joiner connects the surrounding pieces into an emoji sequence.

A grapheme cluster is a text segment used to approximate one user-perceived
character. The
[Unicode grapheme boundary rules](https://www.unicode.org/reports/tr29/#Grapheme_Cluster_Boundaries)
keep this sequence together. It can render as one emoji on a supporting device,
but segmentation does not guarantee a particular typeface or appearance.

A byte is an 8-bit storage or transmission unit. UTF-8 encodes this sequence as
15 bytes. JavaScript's `.length` does not measure that size.

## Truncate at grapheme boundaries

`Intl.Segmenter` can find boundaries before you shorten a label. The limit here
is a whole number of grapheme clusters, starting at zero. If you add an
ellipsis, decide whether it counts towards that limit.

```js
const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });

function takeGraphemes(text, limit) {
  const graphemes = Array.from(
    segmenter.segment(text),
    ({ segment }) => segment,
  );
  return graphemes.slice(0, limit).join("");
}

console.log(Array.from(segmenter.segment("👩🏽‍💻")).length); // 1
console.log(takeGraphemes("👩🏽‍💻!", 1)); // 👩🏽‍💻
console.log(takeGraphemes("👩🏽‍💻!", 0)); // empty string
```

For a short label, collecting the segments in an array is convenient. For long
text, iterate over the segments and stop at the limit. Test joined sequences on
the runtimes you support, since Unicode boundary rules can change.

A label may also need to fit in a database field.
[Check the UTF-8 byte length](https://oddstate.dev/cases/utf8-byte-length)
separately. The
[guide to bytes, code points and visible characters](https://oddstate.dev/guides/text-bytes-and-unicode)
explains how to choose a unit for each limit.

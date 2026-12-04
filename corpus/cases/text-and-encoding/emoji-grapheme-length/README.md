# Emoji string length can differ from grapheme count

`"👩🏽‍💻".length` is `7`, even though the joined emoji is one grapheme cluster.
JavaScript string length counts UTF-16 code units. String iteration counts
Unicode code points. The woman, skin tone modifier, zero-width joiner and
laptop are four code points within one cluster.

## Observed behaviour

In Node, three ways to count `emoji = "👩🏽‍💻"` returned three answers.

- `emoji.length` counted 7 UTF-16 code units.
- `[...emoji].length` counted 4 Unicode code points.
- `Intl.Segmenter` with `granularity: "grapheme"` found 1 cluster.

The exclamation mark in `"👩🏽‍💻!"` formed a separate grapheme.

## Application considerations

When truncating labels to a visible character limit, work at grapheme
boundaries so a cut cannot split this emoji. Keep any separate storage
or transport limit in the units required by that system.

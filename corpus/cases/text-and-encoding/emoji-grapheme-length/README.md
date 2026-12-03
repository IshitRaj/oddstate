# Emoji string length can differ from grapheme count

`"👩🏽‍💻".length` is `7`, even though the joined emoji is one grapheme cluster.
JavaScript string length counts UTF-16 code units. String iteration counts
Unicode code points. The woman, skin tone modifier, zero-width joiner and
laptop are four code points within one cluster.

## Observed behaviour

Node counted seven code units and four code points. With grapheme
granularity, `Intl.Segmenter` returned a single segment for the emoji
and a separate segment for the exclamation mark in `"👩🏽‍💻!"`.

## Application considerations

When truncating labels to a visible character limit, work at grapheme
boundaries so a cut cannot split this emoji. Keep any separate storage
or transport limit in the units required by that system.

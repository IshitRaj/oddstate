# A JavaScript regex word boundary can miss an accented word

A `\bcafé\b` expression can miss `café,` even with the `u` flag. The boundary
requires a change between word and non-word characters. In that mode, `é` and
the comma both fall outside the regex’s word characters. The boundary at the
end of `café` therefore fails even though the literal letters match.

## Observed behaviour

The regex found the unaccented control and missed the accented word.
`Intl.Segmenter` with word granularity identified both as words in the same
sentence.

## Application considerations

For whole-word search in human-readable content, use segmentation suited to the
text’s locale. Keep fixtures with punctuation after a non-ASCII letter as well
as ASCII controls.

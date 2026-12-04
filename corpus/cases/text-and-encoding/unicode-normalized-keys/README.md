# A Map lookup can miss canonically equivalent Unicode keys

A `Map` storing `"caf\u00e9"` misses a lookup for `"cafe\u0301"`. Both spellings
display as `café`. The first uses a single accented letter and the second uses
an `e` followed by a combining acute accent. Unicode Normalisation Form C (NFC)
gives both spellings the same representation. `Map` compares the underlying
strings exactly, so the normalisation has to happen before the comparison.

## Observed behaviour

In Node, the lookup succeeded after applying `normalize("NFC")` to the key at
insertion and lookup. The fixture also shows the scope of NFC. It preserves the
distinction between the ligature `ﬃ` and `ffi`. NFKC maps them together.

## Application considerations

If an index should match canonically equivalent text, apply the same
normalisation to writes and lookups. During migration, existing entries can
converge on one key, so decide how to handle those collisions.

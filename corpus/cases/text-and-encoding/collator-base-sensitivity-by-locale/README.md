# Intl.Collator base sensitivity treats ä differently in German and Swedish

An accent-insensitive comparison with `sensitivity: "base"` can match `a`
with `ä` in German. Swedish collation treats them as separate base letters,
so the same comparison keeps them distinct. ECMA-402
leaves the identification of base letters to the effective locale.
The CLDR standard Swedish ordering puts `ä` after `z`.

## Observed behaviour

Node with ICU 79.1 and CLDR 49.0 sorted `Ähre` before `Apfel` and
`Zoll` in German. In Swedish it sorted `Ähre` last. The test checks the
sign of `compare()` because ECMA-402 specifies the sign and leaves the
exact non-zero number to the implementation.

## Application considerations

Use the intended locale for accent-insensitive matching and sorting.
A user-facing equality comparison at base sensitivity can merge terms
in one locale that users of another locale expect to remain distinct.

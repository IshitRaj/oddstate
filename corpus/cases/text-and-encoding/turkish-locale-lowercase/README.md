# Turkish dotted and dotless I change lowercase matching

`"I".toLowerCase()` returns `"i"`. With `"I".toLocaleLowerCase("tr")`, the
result is `"ı"`, a dotless i. Turkish casing pairs dotless uppercase `I` with
`ı` and dotted uppercase `İ` with `i`.

## Observed behaviour

Node’s locale-independent lowercasing mapped `İ` to `"i\u0307"`, an `i` followed
by a combining dot. With the Turkish locale, `İ` mapped to plain `i`. The
fixture includes both lowercase forms to show which keys match under each rule.

## Application considerations

If a lookup in Turkish text should ignore case, apply the same explicit locale
when creating keys and when looking them up. Choose a stable comparison rule for
machine identifiers, where changing the user’s locale should usually leave
existing keys reachable.

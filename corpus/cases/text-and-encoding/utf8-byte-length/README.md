# JavaScript string length can undercount UTF-8 bytes

`"cafe"` and `"café"` both have JavaScript length `4`. In UTF-8 they
take four and five bytes respectively, so only `"cafe"` fits into a
four-byte field. JavaScript length counts UTF-16 code units. In `café`, the `é` uses one of
those units and takes two bytes in UTF-8. `TextEncoder` gives the actual
UTF-8 bytes.

## Observed behaviour

In Node, the accented word exceeded the four-byte budget. The same check
rejected `"漢字"` at six bytes and accepted `"💡"` at exactly four bytes,
even though both have JavaScript length `2`.

## Application considerations

Measure the bytes at the boundary that enforces the limit. Encode the
field itself for a field limit. If the limit applies to a complete JSON
request, measure the serialised body, including its syntax and escaping.

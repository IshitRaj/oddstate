# URLSearchParams.get() returns the first repeated value

For `tag=tea&tag=coffee`, `URLSearchParams.get("tag")` returns `"tea"`.
`getAll("tag")` returns both values in input order. Form query parsing keeps one
entry per pair, even when several pairs share a name.

## Observed behaviour

In Node, `getAll("tag")` returned `["red tea", "red+tea", "green"]` for the
fixture and `get("tag")` returned `"red tea"`. The fixture also distinguishes
three form decoding details.

- A bare plus becomes a space. The parser decodes `red+tea` as `red tea` and
  `red%2Btea` as `red+tea`.
- A bare field (`flag`) and an explicitly empty field (`empty=`) both yield
  `""`.
- An absent name yields `null` from `get()`.

## Application considerations

Use `getAll()` when repeated fields represent a list. For a field that should
occur once, decide whether to reject duplicates or select one before converting
the query into a single-value record.

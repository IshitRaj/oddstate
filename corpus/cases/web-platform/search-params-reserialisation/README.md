# URLSearchParams.sort() can reserialise %20 as +

Sorting `searchParams` on `https://example.com/search?q=red%20tea`
changes the URL to `https://example.com/search?q=red+tea`. The decoded
value is still `"red tea"`. `URLSearchParams.sort()` updates its associated
URL using URL-encoded form rules, which write spaces as `+`.

## Observed behaviour

Node changed `url.search` from `"?q=red%20tea"` to `"?q=red+tea"`.
There was only one parameter, so its position and decoded value stayed
the same. The same change appeared in `url.href`.

## Application considerations

If a cache key depends on the exact URL string, decide whether to keep
the original query or use a consistent serialisation at every boundary.
Keep the original string before changing `searchParams` when you need
to compare it byte for byte, for example when verifying a signature over the
original query.

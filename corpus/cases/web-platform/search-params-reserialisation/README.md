# URLSearchParams.sort() can reserialise %20 as +

`url.searchParams.sort()` can change `?q=red%20tea` to `?q=red+tea`. The search
term stays `red tea`.

## Why the cache key changed

A search page caches results under the full URL. A helper sorts query parameters
for consistent ordering. It can change the cache key even when nothing moved.

Run `node example.mjs` with Node.js 24+. No request is sent.

```js
const raw = "https://example.com/search?q=red%20tea";
const url = new URL(raw);
const cache = new Map([[raw, "results"]]);
console.log(url.search); // ?q=red%20tea
url.searchParams.sort();
console.log(url.search); // ?q=red+tea
console.log(url.searchParams.get("q")); // red tea
console.log(cache.has(url.href)); // false

function key(input) {
  const copy = new URL(input);
  copy.searchParams.sort();
  return copy.href;
}
console.log(key(raw) === key(url.href)); // true
```

## Choose whether spelling matters

The parameters are linked to their URL. Sorting writes the list back as text, a
step called serialisation. Form encoding writes a space as `+`. The decoded
value remains `red tea` while `href` now contains different characters.

Sorting uses the parameter names and keeps the relative order of values with the
same name. Use the same key function for writes and lookups only when reordering
different names is acceptable. Keep the original input unchanged for exact
comparisons. A literal plus has
[its own encoding in a form query](https://oddstate.dev/cases/form-query-repeated-keys).

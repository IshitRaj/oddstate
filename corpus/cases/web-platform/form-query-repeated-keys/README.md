# URLSearchParams.get() returns the first repeated value

`new URLSearchParams("tag=tea&tag=coffee").get("tag")` returns only `tea`. Both
entries are still there. `getAll("tag")` returns them in the order supplied.

## A filter loses the second selection

A shopping page can send several checked boxes with the same name. Reading one
value hides the other choices. Two tags can also differ by a single character,
as `red tea` and `red+tea` do here.

Run `node example.mjs` with Node.js 24+.

```js
const query = "tag=red+tea&tag=red%2Btea&flag&empty=&tag=green";
const params = new URLSearchParams(query);
console.log(params.get("tag")); // red tea
console.log(JSON.stringify(params.getAll("tag"))); // ["red tea","red+tea","green"]
console.log(JSON.stringify(params.get("flag"))); // ""
console.log(JSON.stringify(params.get("empty"))); // ""
console.log(params.get("missing")); // null

const filters = new URLSearchParams();
for (const tag of params.getAll("tag")) {
  filters.append("tag", tag);
}
console.log(filters.toString()); // tag=red+tea&tag=red%2Btea&tag=green
```

## A space, a plus sign and an empty value

Form query parsing treats a bare `+` as a space. The escape `%2B` represents an
actual plus. Passing decoded strings to `append` lets the API encode each one
correctly. A name with no value and a name followed by `=` both have an empty
string, while a missing name gives `null` from `get`.

For a single-choice field, check `getAll(name).length` before accepting the
first value. You may want to reject a request with conflicting choices. Keep the
original query if the exact spelling matters, since
[serialising parameters can change the URL text](https://oddstate.dev/cases/search-params-reserialisation).

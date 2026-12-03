# A JSON.parse() reviver can leave a hole in an array

A `JSON.parse()` reviver that returns `undefined` for the middle element of
`["A10",null,"A12"]` deletes the property at index 1. The array keeps its length
and `A12` stays at index 2. Array methods such as `map()` skip that hole.

## Observed behaviour

Both arrays had length three. `Object.hasOwn()` found index 1 in the original
and reported it absent in the revived array. `map()` visited two indices after
revival. Serialising the sparse array displayed `null` at the hole again.

## Application considerations

Filter the parsed array explicitly when null placeholders should be removed and
indices may move. Keep explicit nulls when the three positions belong to fixed
fields.

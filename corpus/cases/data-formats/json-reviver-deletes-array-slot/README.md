# A JSON.parse() reviver can leave a hole in an array

A `JSON.parse()` reviver that returns `undefined` for the middle element of
`["A10",null,"A12"]` deletes the property at index 1. The array keeps its length
and `A12` stays at index 2. Array methods such as `map()` skip that hole.

## Observed behaviour

The revived array still had length three. `Object.hasOwn(array, 1)` went from
`true` to `false`, and `map()` visited indices 0 and 2. Stringifying the array
produced `["A10",null,"A12"]` because JSON uses `null` in place of the hole.

## Application considerations

Filter the parsed array explicitly when null placeholders should be removed and
indices may move. Keep explicit nulls when the three positions belong to fixed
fields.

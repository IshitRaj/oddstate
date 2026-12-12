# JSON.stringify() omits undefined object properties

`JSON.stringify({ nickname: undefined })` produces `{}`. In an array the same
value takes up a position, so `JSON.stringify([undefined])` produces `[null]`.

## Why a cleared nickname can come back

Suppose a profile PATCH endpoint leaves omitted fields unchanged and clears a
nickname on `null`. When the form builds a JSON request, setting `nickname` to
`undefined` sends no instruction to clear it. Reloading the profile can bring
back the old name.

Run `node example.mjs` with Node.js 24+ to inspect the actual request bodies.

```js
const draft = { nickname: undefined };
console.log(Object.hasOwn(draft, "nickname")); // true
console.log(JSON.stringify(draft)); // {}
console.log(JSON.stringify(["Ada", undefined, "Jo"])); // ["Ada",null,"Jo"]

function nicknamePatch(edited, value) {
  if (!edited) {
    return {};
  }
  return { nickname: value ?? null };
}

console.log(JSON.stringify(nicknamePatch(false))); // {}
console.log(JSON.stringify(nicknamePatch(true))); // {"nickname":null}
console.log(JSON.stringify(nicknamePatch(true, ""))); // {"nickname":""}
```

## Decide what counts as an edit

JavaScript has an `undefined` value. JSON has no literal for it, which is why
the fixture describes where to insert it in memory. The serialiser can omit an
object property without moving any other field. Dropping an array entry would
shift later positions, so it writes `null` there instead.

Here `edited` records whether the user touched the field. For an edit,
`value ?? null` sends `null` for an absent value and preserves an empty string.
Check the endpoint's contract. In
[JSON Merge Patch](https://oddstate.dev/cases/json-merge-patch-replaces-arrays),
`null` removes an object member. Other APIs may store it or reject it. If array
entries need two empty states, give them different explicit values.

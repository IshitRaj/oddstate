# Why JavaScript replace() changes dollar signs

A customer enters `$& Co` as a display name. The generated label still shows the
placeholder because `$&` in a replacement string means the whole match.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { template: "Hello NAME", name: "$& Co" };
assert.equal(input.template.replace("NAME", input.name), "Hello NAME Co");
assert.equal(
  input.template.replace("NAME", () => input.name),
  "Hello $& Co",
);
```

## Which text is a template?

The first call treats the name as instructions. It inserts the matched word
where the two symbols appeared. The second call asks a function for the final
text and uses its return value directly.

Use a function when the replacement is plain data. Keep string patterns for
deliberate substitutions such as repeating the original match. Test the result
with real punctuation as well as letters.

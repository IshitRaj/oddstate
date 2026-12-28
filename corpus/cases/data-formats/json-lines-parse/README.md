# Why JSON.parse() fails on the second line of a JSONL file

Two valid objects can fail together. Once `JSON.parse()` finishes the first
object, it expects only whitespace. The next opening brace starts a second
value.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { file: '{"message":"a\\nb"}\n{"message":"c"}\n' };
assert.throws(() => JSON.parse(input.file), SyntaxError);
const lines = input.file.split(/\r?\n/);
if (lines.at(-1) === "") {
  lines.pop();
}
const rows = lines.map((line) => JSON.parse(line));
assert.deepEqual(rows, [{ message: "a\nb" }, { message: "c" }]);
assert.throws(() => JSON.parse(""), SyntaxError);
```

## Find the record boundaries

This file uses one physical line per record. The backslash and n inside the
first message turn into a newline only after parsing. The final line break ends
the second record, so remove the single empty piece left by splitting there.

For large files, read one complete line at a time and report the line number on
errors. A blank line between records is invalid JSON Lines. Keep that error
visible. Ordinary pretty-printed JSON can span lines and needs a different
reader.

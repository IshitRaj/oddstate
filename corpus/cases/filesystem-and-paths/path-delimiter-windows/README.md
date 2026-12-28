# Why splitting PATH on a colon breaks Windows paths

A tool looking for two folders finds three pieces after splitting
`C:\Tools;D:\Bin` on a colon. Both cuts happened inside drive names.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";
import { posix, win32 } from "node:path";

const input = { search: "C:\\Tools;D:\\Bin" };
assert.equal(input.search.split(posix.delimiter).length, 3);
assert.deepEqual(input.search.split(win32.delimiter), ["C:\\Tools", "D:\\Bin"]);
assert.notEqual(win32.sep, win32.delimiter);
```

## Two kinds of separator

A path separator divides folders within one name. A list delimiter divides
complete entries in an environment variable. On Windows the first is usually a
backslash and the second is a semicolon.

For the current process, use `path.delimiter`. When inspecting a saved
environment from another machine, use the source platform’s delimiter. Decide
what an empty entry means before dropping it from the list.

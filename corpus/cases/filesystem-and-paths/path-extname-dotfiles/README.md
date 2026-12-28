# Why path.extname() returns an empty string for .env

A backup tool that looks for the extension `.env` will miss the file named
`.env`. The first dot belongs to the name itself.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";
import { posix } from "node:path";

const input = { names: [".env", ".env.local", "report.", "backup.tar.gz"] };
assert.deepEqual(
  input.names.map((name) => posix.extname(name)),
  ["", ".local", ".", ".gz"],
);
assert.equal(posix.basename("/app/.env"), ".env");
```

## Which dot starts the extension?

Node looks at the last part of the path. A dot at the start alone gives no
extension. In `.env.local` the last dot starts `.local`. A name ending in a dot
has a one-character extension.

Match a known dotfile by its basename. For a compound suffix such as `.tar.gz`,
check the whole ending if the archive format matters. The final extension only
tells you about `.gz`.

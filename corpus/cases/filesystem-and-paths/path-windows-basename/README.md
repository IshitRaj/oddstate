# Why path.basename() returns a whole Windows path on Linux

An importer on Linux reads a Windows export and shows the drive and every folder
in the filename column. The parser has treated the backslashes as ordinary
characters.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";
import { posix, win32 } from "node:path";

const input = { source: "C:\\docs\\report.pdf" };
assert.equal(posix.basename(input.source), input.source);
assert.equal(win32.basename(input.source), "report.pdf");
```

## Choose the rules of the source

The default path functions follow the machine running Node. Using the explicit
POSIX and Windows versions side by side makes the difference repeatable on any
machine.

If the manifest specifies Windows paths, use `win32` even on a Linux server.
Replacing every backslash in arbitrary filenames can damage a valid POSIX name.
Record the source format when a feed can contain both.

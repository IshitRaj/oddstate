# Why FileHandle.writeFile() can leave old text at the end

Writing shorter JSON through a handle opened with `r+` can leave the end of the
old document behind. The `r+` flag opens an existing file for reading and
writing without clearing its contents.

## A successful save that fails to parse

A status file changes from `previous` to `ok`. The write starts at byte zero and
finishes successfully. Reading the file back reveals extra text after the
closing brace.

Run `node example.mjs` with Node.js 24+ and a writable temporary directory.

```js
import { mkdtemp, open, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = await mkdtemp(join(tmpdir(), "status-"));
const path = join(dir, "state.json");
try {
  await writeFile(path, '{"state":"previous"}');
  const next = '{"state":"ok"}';
  const handle = await open(path, "r+");
  try {
    await handle.writeFile(next);
  } finally {
    await handle.close();
  }
  console.log(await readFile(path, "utf8")); // {"state":"ok"}ious"}
  await writeFile(path, next);
  console.log(JSON.parse(await readFile(path, "utf8")).state); // ok
} finally {
  await rm(dir, { recursive: true });
}
```

## Replace a document or edit some bytes?

The shorter write overwrites only the bytes it supplies. The leftover `ious"}`
makes the result invalid JSON. Passing a pathname to `writeFile` instead opens
with `w` by default, reducing the file to zero length before writing.

If you reuse a handle for a replacement, start at byte zero and
[set the final length in bytes](https://oddstate.dev/cases/truncate-extends-with-zeroes).
Neither approach guarantees that concurrent readers see only complete versions.
For that requirement consider writing a separate file and renaming it on a
filesystem that supports atomic replacement.

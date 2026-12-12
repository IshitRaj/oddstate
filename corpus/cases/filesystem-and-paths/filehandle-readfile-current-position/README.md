# FileHandle.readFile() starts at the current file position

After reading the four bytes `EVT1`, `handle.readFile()` can return just the
remaining data. It starts at the handle's current position, which a normal
sequential read advances.

## Inspect the header without losing it

An importer opens a file and gets a handle that tracks the current byte
position. It checks the file's signature, the short prefix identifying its
format. The parser it calls next expects that same signature. Both reads below
find `EVT1`, yet the parser would receive different inputs.

Run `node example.mjs` with Node.js 24+ and a writable temporary directory.

```js
import { mkdtemp, open, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = await mkdtemp(join(tmpdir(), "events-"));
const path = join(dir, "event");
try {
  await writeFile(path, "EVT1data");
  for (const position of [null, 0]) {
    const handle = await open(path, "r");
    try {
      const header = Buffer.alloc(4);
      const { bytesRead } = await handle.read(header, 0, 4, position);
      if (bytesRead !== 4) {
        throw new Error("Short header");
      }
      console.log(header.toString(), await handle.readFile("utf8"));
    } finally {
      await handle.close();
    }
  }
} finally {
  await rm(dir, { recursive: true });
}
// EVT1 data
// EVT1 EVT1data
```

## Who should consume the first four bytes?

Each handle starts at byte zero. With `null`, reading the header moves the next
read to byte four. Giving the explicit position `0` as the last argument leaves
the current position untouched. It does not rewind a handle that has already
advanced. That works on a regular file that supports reading at a chosen offset.

Use the sequential form if the next step wants only the payload. If it needs the
entire file, use a positioned read on a fresh handle or reopen the file. The
current position also matters
[when writing through a handle](https://oddstate.dev/cases/filehandle-writefile-leaves-tail).

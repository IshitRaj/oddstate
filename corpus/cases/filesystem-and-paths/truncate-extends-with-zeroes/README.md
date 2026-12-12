# fs.truncate() can grow a file and fill the new bytes with zeros

`truncate(path, 8)` extends a four-byte file to eight bytes. The argument
specifies the final size. Reading the four new bytes gives zeros.

## A partial record passes a size check

A sensor saves an eight-byte record with a four-byte header and a four-byte
reading. If an interrupted write saved only the header, setting the file length
to eight makes it look complete. A reader could interpret the new bytes as a
genuine measurement of zero.

Run `node example.mjs` on Node.js 24+ with writable temporary storage.

```js
import {
  mkdtemp,
  readFile,
  rm,
  stat,
  truncate,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = await mkdtemp(join(tmpdir(), "record-"));
const path = join(dir, "sample");
try {
  await writeFile(path, Buffer.from([73, 68, 0, 7]));
  const size = (await stat(path)).size;
  console.log(size < 8); // true
  await truncate(path, 8);
  console.log((await readFile(path)).join(",")); // 73,68,0,7,0,0,0,0
  await truncate(path, 2);
  console.log((await readFile(path)).join(",")); // 73,68
} finally {
  await rm(dir, { recursive: true });
}
```

## Check the direction before changing the length

If the goal is to
[remove leftover bytes](https://oddstate.dev/cases/filehandle-writefile-leaves-tail),
compare the size with the intended length first. For a file you control, shorten
it only when it is too long. Report a short record before changing it.

Extending can be useful when the format defines the missing area as zero-filled.
This example checks what a reader sees. Physical disk allocation depends on the
filesystem.

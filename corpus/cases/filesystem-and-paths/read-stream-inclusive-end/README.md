# createReadStream() treats the end offset as inclusive

For `ABCDEF`, a Node file stream with `start: 2, end: 4` reads `CDE`. For a
buffer containing those same bytes, `bytes.subarray(2, 4)` gives `CD`. The
stream includes the final byte, while the buffer view stops just before it.

## Why two adjacent chunks overlap

Suppose a preview reads bytes in small ranges. If one stream ends at 4 and the
next starts at 4, both include `E`. Positions start at zero, so byte 2 is `C`
and byte 4 is `E`.

Run `node example.mjs` with Node.js 24+ and writable temporary storage.

```js
import { createReadStream } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { text } from "node:stream/consumers";

const dir = await mkdtemp(join(tmpdir(), "range-"));
const path = join(dir, "sample");
const bytes = Buffer.from("ABCDEF");
const read = (start, end) => text(createReadStream(path, { start, end }));

async function slice(start, stop) {
  if (start === stop) {
    return "";
  }
  return read(start, stop - 1);
}

try {
  await writeFile(path, bytes);
  console.log(await read(2, 4)); // CDE
  console.log(bytes.subarray(2, 4).toString()); // CD
  console.log(await slice(2, 4)); // CD
  console.log(await read(4, 4)); // E
  console.log(JSON.stringify(await slice(4, 4))); // ""
} finally {
  await rm(dir, { recursive: true });
}
```

## Convert an exclusive stop just once

For ordered offsets within this file, subtract one from the first excluded byte.
Handle an empty range separately because equal stream endpoints still request
one byte.

The example uses ASCII so each letter occupies one byte. For other text, a byte
range can
[split a UTF-8 sequence](https://oddstate.dev/cases/utf8-split-sequence).

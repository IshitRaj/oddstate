# Raw DEFLATE and zlib-wrapped DEFLATE need different decoders

Use `inflateRawSync()` for raw DEFLATE and `inflateSync()` for zlib-wrapped
DEFLATE. Both formats can carry the same reading. Only the second includes a
zlib header and checksum.

## Two devices send the same temperature

Two sensors both describe their output as “deflate”. One sends compressed blocks
alone. The other adds a header before the blocks and an Adler-32 checksum after
them. The decoder uses the checksum to check the uncompressed data.

Run `node example.mjs` with Node.js 24+.

```js
import {
  deflateRawSync,
  deflateSync,
  inflateRawSync,
  inflateSync,
} from "node:zlib";

const raw = deflateRawSync("21.5");
const wrapped = deflateSync("21.5");
for (const [decode, bytes] of [
  [inflateSync, raw],
  [inflateRawSync, wrapped],
]) {
  try {
    decode(bytes);
  } catch (error) {
    console.log(error.code);
  }
}
// Z_DATA_ERROR
// Z_DATA_ERROR
console.log(inflateRawSync(raw).toString()); // 21.5
console.log(inflateSync(wrapped).toString()); // 21.5
```

## How to choose an inflater

The wrapped decoder looks for a header where the raw stream already contains
blocks. The raw decoder tries to interpret the header as compressed data. Both
mismatches fail for these inputs. A particular error message is a poor way to
identify arbitrary bytes.

Check which format the sender specifies before choosing a decoder. If a wrapped
stream fails its checksum, report the failure instead of silently retrying as
raw data. A [gzip file](https://oddstate.dev/cases/gzip-concatenated-members)
has its own header and trailer and needs a gzip reader.

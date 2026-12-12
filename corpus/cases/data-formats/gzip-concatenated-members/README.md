# A gzip file can contain more than one compressed member

Two complete gzip files joined byte for byte form a valid gzip file. Node's
`gunzipSync()` reads both parts. An importer that stops after the first part can
return a plausible but incomplete log.

## Check the last batch as well as the first

Suppose a collector compresses each hour separately and appends the bytes to a
daily archive. Each part, called a member, has its own header, compressed data
and trailer. The end of a member need not be the end of the file.

Save as `example.mjs` and run `node example.mjs` with Node.js 24+.

```js
import { gzipSync, gunzipSync } from "node:zlib";

const morning = gzipSync("09:00 open\n");
const next = gzipSync("10:00 close\n");
const day = Buffer.concat([morning, next]);
const decode = (bytes) => gunzipSync(bytes).toString().trim();

console.log(decode(day.subarray(0, morning.length))); // 09:00 open
console.log(decode(day.subarray(morning.length))); // 10:00 close
console.log(decode(day).split("\n").join(", ")); // 09:00 open, 10:00 close
```

## How to detect a missing batch

The first slice is a complete gzip file, so decoding it succeeds. Only checking
for an exception would miss the lost closing event. Test a known record from the
final member or compare the result with an independent batch count.

The example knows the split point because it created both members. When testing
another reader, pass the combined binary fixture intact and check for both log
lines. For large logs use a streaming reader with multi-member support. These
rules concern gzip, which uses
[different framing from raw DEFLATE and zlib](https://oddstate.dev/cases/raw-deflate-versus-zlib-wrapper).

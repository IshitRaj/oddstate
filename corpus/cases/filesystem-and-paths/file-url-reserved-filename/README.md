# A filename containing # or % needs file URL conversion

The filename `/exports/part%20#2.csv` contains a literal `%20` and a hash.
Building a file URL by joining strings turns the first into a space when decoded
and the second into the start of a fragment.

## An export name gets cut short

Suppose a report tool stores local paths as URLs. A fragment is the part after
`#` used to refer to something within a resource. It is separate from the URL
path. In a URL, `%20` represents a space. That explains the trailing space in
the second output line.

Run `node example.mjs` on Node.js 24+. Explicit POSIX mode makes this a string
conversion on any host.

```js
import { fileURLToPath, pathToFileURL } from "node:url";

const path = "/exports/part%20#2.csv";
const mode = { windows: false };
const direct = new URL("file://" + path);
console.log(direct.hash); // #2.csv
console.log(JSON.stringify(fileURLToPath(direct, mode))); // "/exports/part "

const url = pathToFileURL(path, mode);
console.log(url.pathname); // /exports/part%2520%232.csv
console.log(fileURLToPath(url, mode) === path); // true
```

## Convert once in each direction

`pathToFileURL` encodes the percent sign as `%25` and the hash as `%23`. The
digits `20` following the original percent sign are ordinary filename
characters. Decoding a second time would turn them into a space.

Use `fileURLToPath` to recover a native name. Keep `pathname` for work on the
URL itself, especially when
[a file URL also has a host](https://oddstate.dev/cases/file-url-host-windows-unc).

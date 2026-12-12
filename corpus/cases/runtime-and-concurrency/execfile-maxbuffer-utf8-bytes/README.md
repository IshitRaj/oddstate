# Why four characters can exceed a four-byte execFile() limit

A four-byte `maxBuffer` accepts `ABCD` but rejects `éBCD`. Both strings have
JavaScript length four. The accented letter takes two bytes in UTF-8, bringing
the second output to five bytes.

## A translated label exceeds the output limit

An importer runs a command and reserves one byte for each letter of its output.
Node's `execFile()` collects that output from the child process's standard
output stream (`stdout`). Asking for decoded text still leaves the limit in
bytes.

Save as `example.mjs` and run `node example.mjs` with Node.js 24+. The child
uses the same Node executable and prints no trailing newline.

```js
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
const print = "process.stdout.write(process.argv[1])";
for (const label of ["ABCD", "éBCD"]) {
  console.log(label.length, Buffer.byteLength(label, "utf8"));
  try {
    const { stdout } = await run(process.execPath, ["-e", print, label], {
      maxBuffer: 4,
      encoding: "utf8",
    });
    console.log(stdout);
  } catch (error) {
    console.log(error.code);
  }
}
// 4 4
// ABCD
// 4 5
// ERR_CHILD_PROCESS_STDIO_MAXBUFFER
```

## Budget for the encoded output

For known text, use
[the UTF-8 byte length](https://oddstate.dev/cases/utf8-byte-length) and include
any extra separators or newlines the program writes. A limit of five would fit
both labels here. Node applies the same limit separately to the standard error
stream (`stderr`).

Treat overflow as a failed command even if some output arrived. For larger
exports, consider `spawn` and count bytes while reading the streams so you can
enforce a limit without collecting everything first.

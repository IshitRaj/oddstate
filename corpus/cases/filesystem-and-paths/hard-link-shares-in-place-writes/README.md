# Why editing a file also changes its hard link

A hard link gives one file a second name. Editing the file in place changes what
both names read. A separate copy keeps the original contents.

## Will yesterday's archive change?

An archive job might link a daily report into a history folder to save space.
Later the exporter writes through the original name. The history entry can now
show today's numbers.

Run `node example.mjs` with Node.js 24+ on a local temporary volume that
supports hard links.

```js
import {
  copyFile,
  link,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = await mkdtemp(join(tmpdir(), "archive-"));
const report = join(dir, "report");
const linked = join(dir, "linked");
const copied = join(dir, "copied");
try {
  await writeFile(report, "Monday");
  await link(report, linked);
  await copyFile(report, copied);
  await writeFile(report, "Tuesday");
  console.log(await readFile(linked, "utf8")); // Tuesday
  console.log(await readFile(copied, "utf8")); // Monday
} finally {
  await rm(dir, { recursive: true });
}
```

## Follow the file behind the name

`link` adds another directory entry pointing to the same underlying file. The
final `writeFile` opens that file, clears its contents and writes new bytes.
Both names still lead to it. `copyFile` produced a separate file.

Keep independent copies for reports that can change. Hard links work well when
files stay unchanged. There is also a difference between
[writing through the original name](https://oddstate.dev/cases/filehandle-writefile-leaves-tail)
and renaming a new file over that name. A rename replaces one directory entry.
The other link still points to the old file.

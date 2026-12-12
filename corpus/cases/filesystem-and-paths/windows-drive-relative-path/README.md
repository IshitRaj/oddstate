# A Windows path with a drive letter can still be relative

`C:reports\daily.csv` is relative to a directory on drive C. The backslash after
the colon in `C:\reports\daily.csv` anchors the path at the root of that drive.

## Why the same drive can lead to two folders

A nightly task starts in `C:\jobs\nightly`. A configuration check accepts any
path starting with `C:`. The first spelling now puts the report under the task's
folder, even if the operator expected it at the drive root.

Run `node example.mjs` with Node.js 24+. The example uses Windows path rules on
any host and opens no files. Each doubled backslash in a JavaScript string
represents one backslash.

```js
import { win32, posix } from "node:path";

const base = "C:\\jobs\\nightly";
const relative = "C:reports\\daily.csv";
const rooted = "C:\\reports\\daily.csv";
console.log(win32.isAbsolute(relative)); // false
console.log(win32.isAbsolute(rooted)); // true
console.log(win32.resolve(base, relative)); // C:\jobs\nightly\reports\daily.csv
console.log(win32.resolve(base, rooted)); // C:\reports\daily.csv
console.log(win32.basename(rooted)); // daily.csv
console.log(posix.basename(rooted)); // C:\reports\daily.csv
```

## Check the root as well as the drive

The explicit base on the same drive makes the relative result predictable.
Without it, resolving a drive-relative name can depend on the current directory
for that drive. POSIX treats backslashes as ordinary filename characters, which
explains the final line.

Use `win32` for Windows manifests. If you require a specific drive and root,
check both. A leading backslash alone can mean the current drive's root. Decide
separately whether to allow
[network share paths](https://oddstate.dev/cases/file-url-host-windows-unc).

# path.join() and path.resolve() handle a later absolute segment differently

`path.posix.join("/imports/staged", "/archive/report.csv")` keeps the staging
directory. `path.posix.resolve` with the same arguments returns
`/archive/report.csv`.

## Can a setting override the default folder?

A report job accepts either a filename under a default folder or an absolute
destination chosen by an operator. An absolute POSIX path starts at the root,
marked by the leading slash. Changing one helper can change where that job
writes.

Run `node example.mjs` with Node.js 24+ on any platform. These calls only
construct strings.

```js
import { posix } from "node:path";

const base = "/imports/staged";
for (const setting of ["/archive/report.csv", "archive/report.csv"]) {
  console.log(posix.join(base, setting));
  console.log(posix.resolve(base, setting));
}
// /imports/staged/archive/report.csv
// /archive/report.csv
// /imports/staged/archive/report.csv
// /imports/staged/archive/report.csv
```

## Which setting wins?

`join` joins the pieces and normalises the combined path, including repeated
separators. `resolve` works from right to left until it has an absolute path. In
the first pair it already has one before reaching `base`. In the second pair it
needs `base`.

Use `resolve` if an absolute setting should win. If the setting must be
relative, check that rule explicitly. Even a relative path such as
`../report.csv` can move up a directory. Check the final destination if it must
stay under the base. For Windows configuration,
[a drive letter alone does not make a path absolute](https://oddstate.dev/cases/windows-drive-relative-path).

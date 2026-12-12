# How wx prevents two writers from creating the same file

Two jobs can both observe that a file is missing. Opening it with `wx` lets only
one create it on a local filesystem that supports exclusive creation. The other
gets `EEXIST`.

## Who claimed the export?

Two workers might try to reserve the same report name. Checking for the file and
then writing it leaves time for the other worker to act between those steps. In
`wx`, `w` requests a write and `x` requires the file to be new. The filesystem
checks and creates the file in one operation.

Run `node example.mjs` with Node.js 24+ and writable local temporary storage.

```js
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = await mkdtemp(join(tmpdir(), "claim-"));
const path = join(dir, "claimed.txt");
try {
  const names = ["east", "west"];
  const results = await Promise.allSettled(
    names.map((name) => writeFile(path, name, { flag: "wx" })),
  );
  const winner = results.findIndex((r) => r.status === "fulfilled");
  const other = results.find((r) => r.status === "rejected");
  console.log(other.reason.code); // EEXIST
  console.log((await readFile(path, "utf8")) === names[winner]); // true
} finally {
  await rm(dir, { recursive: true });
}
```

## When can another job read the report?

Either job can win. Treat `EEXIST` as a conflict and report other errors
separately. The example
[waits for both attempts to finish](https://oddstate.dev/cases/promise-all-rejection-side-effects)
before inspecting the contents.

A reader can see a newly created file before its writer finishes. Use a separate
completion signal if that matters. Check the storage system's guarantees before
relying on exclusive creation on a network share.

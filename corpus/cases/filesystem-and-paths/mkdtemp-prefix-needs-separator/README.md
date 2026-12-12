# mkdtemp() appends to its prefix and can create a sibling

`mkdtemp(cachePath)` appends random characters directly to the path. If the path
ends in `cache`, the new directory sits beside `cache`. End the prefix with a
separator to put the directory inside it.

## Why cleanup misses a job

A cleanup task scans only the children of a managed cache. A path ending in
`cacheABC123` shares the cache's parent and falls outside that scan. The actual
suffix varies, so test the parent directory instead of guessing the name.

Run `node example.mjs` on Node.js 24+ with writable temporary storage.

```js
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, sep } from "node:path";

const root = await mkdtemp(join(tmpdir(), "workspace-"));
try {
  const cache = join(root, "cache");
  await mkdir(cache);
  const sibling = await mkdtemp(cache);
  const child = await mkdtemp(cache + sep);
  const job = await mkdtemp(join(cache, "job-"));
  console.log(dirname(sibling) === root); // true
  console.log(dirname(child) === cache); // true
  console.log(dirname(job) === cache); // true
} finally {
  await rm(root, { recursive: true });
}
```

## Keep temporary jobs inside the cache

`sep` supplies the platform's directory separator. After that separator the
random suffix forms a new filename. Adding `job-` as the last segment gives the
child a recognisable name as well.

Create the intended parent first. Keep the exact path returned by `mkdtemp` for
cleanup. If the last segment comes from configuration, check
[how an absolute path affects join and resolve](https://oddstate.dev/cases/path-join-versus-resolve-root).

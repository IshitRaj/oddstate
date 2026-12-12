# An unref() timer alone cannot keep a Node process alive

A timer marked with `unref()` lets Node exit before the callback runs if nothing
else keeps the process alive. A successful exit can therefore leave the final
status line unwritten.

## Did the command flush its last message?

A command-line importer might delay a final log write to combine several
updates. If no more jobs arrive, the timer may be the only reason the process is
still running.

Run `node example.mjs` with Node.js 24+. Separate child processes keep the
parent's work from affecting when each child exits.

```js
import { spawnSync } from "node:child_process";

const source = 'setTimeout(() => console.log("saved"), 100)';
for (const suffix of [".unref()", ""]) {
  const child = spawnSync(process.execPath, ["-e", source + suffix], {
    encoding: "utf8",
  });
  console.log(child.status, JSON.stringify(child.stdout.trim()));
}
// 0 ""
// 0 "saved"
```

## Keep required work alive

Both children exited with status zero. The first had no work left that required
Node to stay alive, so it exited before printing `saved`. `unref()` leaves the
timer scheduled. If another task keeps the event loop running, the callback can
still run.

For a required flush, keep the timer referenced or start the write directly and
wait for completion. A pending promise alone cannot keep an otherwise idle
process alive. Reserve `unref()` for optional tasks such as periodic cleanup. If
a command exits with missing output, also check
[whether the parent limited the number of bytes it collected](https://oddstate.dev/cases/execfile-maxbuffer-utf8-bytes).

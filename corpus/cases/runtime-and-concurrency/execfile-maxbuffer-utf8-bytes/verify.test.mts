import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { test } from "node:test";
import { promisify } from "node:util";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

const run = promisify(execFile);
const script = "process.stdout.write(process.argv[1])";

test("equal string lengths can produce different execFile maxBuffer outcomes", async () => {
  const options = { maxBuffer: input.maxBuffer, encoding: "utf8" } as const;
  assert.equal(input.ascii.length, input.accented.length);
  assert.equal(Buffer.byteLength(input.ascii), input.maxBuffer);
  assert.ok(Buffer.byteLength(input.accented) > input.maxBuffer);

  const result = await run(
    process.execPath,
    ["-e", script, "--", input.ascii],
    options,
  );
  assert.equal(result.stdout, input.ascii);
  await assert.rejects(
    run(process.execPath, ["-e", script, "--", input.accented], options),
    { code: expected.code },
  );
});

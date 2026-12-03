import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { open } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("an existing r+ handle keeps the old tail while a pathname write truncates", async (context) => {
  const directory = mkdtempSync(join(tmpdir(), "oddstate-write-tail-"));
  context.after(() => rmSync(directory, { recursive: true, force: true }));
  const file = join(directory, "state.json");
  writeFileSync(file, input.older);

  const handle = await open(file, "r+");
  try {
    await handle.writeFile(input.replacement);
  } finally {
    await handle.close();
  }
  const preservedTail = readFileSync(file, "utf8");
  assert.equal(preservedTail, expected.leftover);
  assert.throws(() => JSON.parse(preservedTail), SyntaxError);

  writeFileSync(file, input.replacement);
  assert.equal(readFileSync(file, "utf8"), input.replacement);
  assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), { state: "ok" });
});

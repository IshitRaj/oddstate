import assert from "node:assert/strict";
import {
  copyFileSync,
  linkSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import input from "./fixtures/input.json" with { type: "json" };

test("rewriting the original updates its hard link and preserves its copy", (context) => {
  const directory = mkdtempSync(join(tmpdir(), "oddstate-hard-link-"));
  context.after(() => rmSync(directory, { recursive: true, force: true }));
  const source = join(directory, input.source);
  const linked = join(directory, input.hardLink);
  const copied = join(directory, input.copy);

  writeFileSync(source, input.before);
  linkSync(source, linked);
  copyFileSync(source, copied);
  assert.equal(readFileSync(linked, "utf8"), input.before);

  writeFileSync(source, input.after);
  assert.equal(readFileSync(linked, "utf8"), input.after);
  assert.equal(readFileSync(copied, "utf8"), input.before);
});

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, sep } from "node:path";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("adding a separator changes the parent of the generated directory", (context) => {
  const root = mkdtempSync(join(tmpdir(), "oddstate-prefix-"));
  context.after(() => rmSync(root, { recursive: true, force: true }));
  const folder = join(root, input.folder);
  mkdirSync(folder);

  const sibling = mkdtempSync(folder);
  const child = mkdtempSync(folder + sep);
  assert.equal(dirname(sibling), root);
  assert.ok(basename(sibling).startsWith(input.folder));
  assert.equal(dirname(sibling) === folder, expected.prefixOnly);
  assert.equal(dirname(child) === folder, expected.directoryPrefix);
});

import assert from "node:assert/strict";
import {
  copyFileSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  truncateSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("extension preserves the prefix and exposes zero bytes", (context) => {
  const directory = mkdtempSync(join(tmpdir(), "oddstate-truncate-"));
  context.after(() => rmSync(directory, { recursive: true, force: true }));
  const file = join(directory, "packet.bin");
  copyFileSync(new URL("./fixtures/packet.bin", import.meta.url), file);

  truncateSync(file, input.longer);
  assert.deepEqual(Array.from(readFileSync(file)), expected.extended);

  truncateSync(file, input.shorter);
  assert.deepEqual(Array.from(readFileSync(file)), expected.shortened);
});

import assert from "node:assert/strict";
import { posix, win32 } from "node:path";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("a drive-relative path keeps the base directory on that drive", () => {
  assert.equal(win32.isAbsolute(input.driveRelative), false);
  assert.equal(win32.isAbsolute(input.driveAbsolute), true);
  assert.equal(
    win32.resolve(input.base, input.driveRelative),
    expected.relativeResolved,
  );
  assert.equal(
    win32.resolve(input.base, input.driveAbsolute),
    expected.absoluteResolved,
  );
  assert.equal(win32.basename(input.driveAbsolute), expected.windowsBasename);
  assert.equal(posix.basename(input.driveAbsolute), expected.posixBasename);
});

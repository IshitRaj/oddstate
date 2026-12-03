import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("hosted file URLs are UNC paths in Windows mode and invalid in POSIX mode", () => {
  assert.equal(
    fileURLToPath(input.remote, { windows: true }),
    expected.remoteWindows,
  );
  assert.throws(() => fileURLToPath(input.remote, { windows: false }), {
    code: expected.error,
  });
  assert.equal(
    fileURLToPath(input.local, { windows: true }),
    expected.localWindows,
  );
  assert.equal(
    fileURLToPath(input.local, { windows: false }),
    expected.localPosix,
  );
});

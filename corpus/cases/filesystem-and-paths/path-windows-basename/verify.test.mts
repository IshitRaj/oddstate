import assert from "node:assert/strict";
import { posix, win32 } from "node:path";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why path.basename() returns a whole Windows path on Linux", () => {
  assert.equal(posix.basename(input.source), input.source);
  assert.equal(win32.basename(input.source), "report.pdf");
});

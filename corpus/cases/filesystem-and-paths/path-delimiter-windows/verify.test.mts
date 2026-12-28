import assert from "node:assert/strict";
import { posix, win32 } from "node:path";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why splitting PATH on a colon breaks Windows paths", () => {
  assert.equal(input.search.split(posix.delimiter).length, 3);
  assert.deepEqual(input.search.split(win32.delimiter), [
    "C:\\Tools",
    "D:\\Bin",
  ]);
  assert.notEqual(win32.sep, win32.delimiter);
});

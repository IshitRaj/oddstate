import assert from "node:assert/strict";
import { posix } from "node:path";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why path.extname() returns an empty string for .env", () => {
  assert.deepEqual(
    input.names.map((name) => posix.extname(name)),
    ["", ".local", ".", ".gz"],
  );
  assert.equal(posix.basename("/app/.env"), ".env");
});

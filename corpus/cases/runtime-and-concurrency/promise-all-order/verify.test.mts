import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why Promise.all() returns results in input order", async () => {
  const finished = new Set();
  const preview = Promise.resolve(input.preview).then((name) => {
    finished.add(name);
    return name;
  });
  const cover = preview.then(() => {
    finished.add(input.cover);
    return input.cover;
  });
  const files = await Promise.all([cover, preview]);
  assert.deepEqual([...finished], ["thumb", "cover"]);
  assert.deepEqual(files, ["cover", "thumb"]);
});

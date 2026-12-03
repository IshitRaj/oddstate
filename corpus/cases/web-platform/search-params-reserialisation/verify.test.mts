import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("sorting a single parameter rewrites the URL without changing the decoded entry", () => {
  const url = new URL(input.url);
  assert.equal(url.search, expected.before);
  assert.deepEqual([...url.searchParams], expected.entries);

  url.searchParams.sort();

  assert.equal(url.search, expected.after);
  assert.equal(url.href, expected.href);
  assert.deepEqual([...url.searchParams], expected.entries);
});

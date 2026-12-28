import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why editing URL.searchParams also changes the URL", () => {
  const original = new URL(input.link);
  assert.equal(original.search, "?page=1");
  const live = original.searchParams;
  live.set("page", input.next);
  assert.equal(original.search, "?page=2");
  const draft = new URLSearchParams(live);
  draft.set("page", "3");
  assert.equal(draft.toString(), "page=3");
  assert.equal(original.search, "?page=2");
});

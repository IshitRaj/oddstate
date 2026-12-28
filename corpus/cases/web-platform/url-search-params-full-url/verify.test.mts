import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why URLSearchParams.get() misses the first parameter", () => {
  const raw = new URLSearchParams(input.link);
  assert.equal(raw.get("colour"), null);
  assert.equal(raw.get("size"), "M#photos");
  const params = new URL(input.link).searchParams;
  assert.equal(params.get("colour"), "red");
  assert.equal(params.get("size"), "M");
});

import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why FormData sends false as a truthy string", () => {
  const form = new FormData();
  form.set("alerts", String(input.enabled));
  const value = form.get("alerts");
  assert.equal(Boolean(value), true);
  assert.equal(value === "true", false);
  assert.equal(value, "false");
  assert.equal(form.get("missing"), null);
});

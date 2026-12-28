import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why Headers.append() keeps the old header value", () => {
  const headers = new Headers({ Accept: input.original });
  headers.append("accept", input.next);
  assert.equal(headers.get("ACCEPT"), "application/json, text/plain");
  headers.set("Accept", input.next);
  assert.equal(headers.get("accept"), "text/plain");
});

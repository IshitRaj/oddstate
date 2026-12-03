import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("getSetCookie preserves both fields while comma splitting breaks the date", () => {
  const headers = new Headers();

  for (const value of input) {
    headers.append("Set-Cookie", value);
  }

  assert.deepEqual(headers.getSetCookie(), expected.separateValues);

  const combined = headers.get("Set-Cookie");
  assert.ok(combined !== null);
  const fragments = combined.split(",").map((part) => part.trim());
  assert.deepEqual(fragments, expected.commaSplit);
});

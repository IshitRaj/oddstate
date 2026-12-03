import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("partial encoding stops at a scalar boundary and reports both units", () => {
  const encoder = new TextEncoder();
  const results = input.capacities.map((capacity) => {
    const destination = new Uint8Array(capacity).fill(input.fill);
    const progress = encoder.encodeInto(input.text, destination);
    return { ...progress, bytes: [...destination] };
  });
  assert.deepEqual(results, expected);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("How padStart() can split an emoji in half", () => {
  const padded = input.badge.padStart(2, input.star);
  assert.equal(padded.length, 2);
  assert.throws(() => encodeURIComponent(padded), URIError);
  const badge = input.star.repeat(1) + input.badge;
  assert.equal(badge, "🌟7");
  assert.doesNotThrow(() => encodeURIComponent(badge));
});

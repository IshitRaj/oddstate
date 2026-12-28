import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("URLSearchParams repairs input that encodeURIComponent rejects", () => {
  const lone = String.fromCharCode(...input.lone);
  const paired = String.fromCharCode(...input.paired);

  assert.throws(() => encodeURIComponent(lone), URIError);
  const cut = paired.slice(0, 1);
  assert.throws(() => encodeURIComponent(cut), URIError);
  assert.equal(new URLSearchParams({ q: cut }).toString(), expected.query);
  const query = new URLSearchParams({ q: lone });
  assert.equal(query.get("q"), expected.replacement);
  assert.equal(query.toString(), expected.query);
  assert.equal(encodeURIComponent(paired), expected.paired);
  assert.equal(
    new URLSearchParams({ q: paired }).toString(),
    "q=" + expected.paired,
  );
});

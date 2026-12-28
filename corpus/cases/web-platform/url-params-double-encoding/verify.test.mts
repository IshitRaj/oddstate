import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why URLSearchParams changes %20 to %2520", () => {
  const query = new URLSearchParams();
  query.set("q", input.escaped);
  assert.equal(query.toString(), "q=red%2520tea");
  assert.equal(new URLSearchParams(query.toString()).get("q"), input.escaped);
  query.set("q", input.term);
  assert.equal(query.toString(), "q=red+tea");
  assert.equal(new URLSearchParams(query.toString()).get("q"), input.term);
});

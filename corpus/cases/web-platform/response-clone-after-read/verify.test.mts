import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why Response.clone() throws after reading the body", async () => {
  const reply = new Response(input.body);
  const copy = reply.clone();
  assert.equal(await reply.text(), input.body);
  assert.throws(() => reply.clone(), TypeError);
  assert.deepEqual(await copy.json(), { ok: true });
});

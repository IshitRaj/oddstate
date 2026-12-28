import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why Response.text() ignores the charset header", async () => {
  const bytes = Uint8Array.from(input.bytes);
  const headers = { "Content-Type": input.type };
  const response = new Response(bytes, { headers });
  assert.equal(
    response.headers.get("content-type"),
    "text/plain; charset=windows-1252",
  );
  assert.equal(await response.text(), "caf\uFFFD");
  const raw = await new Response(bytes, { headers }).arrayBuffer();
  assert.equal(new TextDecoder("windows-1252").decode(raw), "café");
});

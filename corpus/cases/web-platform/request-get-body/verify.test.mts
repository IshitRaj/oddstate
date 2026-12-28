import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why a Fetch GET request with a body throws a TypeError", () => {
  for (const method of ["GET", "HEAD"]) {
    assert.throws(
      () => new Request(input.address, { method, body: "" }),
      TypeError,
    );
  }
  const url = new URL(input.address);
  url.searchParams.set("q", input.term);
  const request = new Request(url);
  assert.equal(request.body, null);
  assert.equal(request.url, "https://example.org/search?q=red+tea");
});

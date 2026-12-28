import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why decoding a URL path can add an extra segment", () => {
  const { pathname } = new URL(input.link);
  assert.deepEqual(decodeURIComponent(pathname).split("/"), [
    "",
    "music",
    "AC",
    "DC",
  ]);
  assert.deepEqual(pathname.split("/").map(decodeURIComponent), [
    "",
    "music",
    "AC/DC",
  ]);
  assert.throws(() => decodeURIComponent("%zz"), URIError);
});

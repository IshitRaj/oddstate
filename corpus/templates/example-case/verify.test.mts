import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import metadata from "./case.json" with { type: "json" };

test("the form query parser distinguishes a bare plus from an encoded plus", () => {
  const fixture = metadata.fixtures.find(({ id }) => id === "input");
  assert.ok(fixture);
  const file = new URL(`./fixtures/${fixture.file}`, import.meta.url);
  const input: unknown = JSON.parse(readFileSync(file, "utf8"));
  assert.ok(
    input && typeof input === "object" && "bare" in input && "encoded" in input,
  );
  assert.ok(
    typeof input.bare === "string" && typeof input.encoded === "string",
  );

  assert.equal(new URLSearchParams(input.bare).get("q"), "a b");
  assert.equal(new URLSearchParams(input.encoded).get("q"), "a+b");
});

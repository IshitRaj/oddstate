import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("a relative endpoint retains the version path only with a trailing slash", () => {
  assert.equal(
    new URL(input.endpoint, input.baseWithoutSlash).href,
    expected.withoutSlash,
  );
  assert.equal(
    new URL(input.endpoint, input.baseWithSlash).href,
    expected.withSlash,
  );
});

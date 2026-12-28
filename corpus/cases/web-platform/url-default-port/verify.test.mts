import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why URL.port is empty even when the URL says 443", () => {
  assert.notEqual(input.explicit, input.implicit);
  assert.ok(input.explicit.endsWith(":443/"));
  const address = new URL(input.explicit);
  assert.equal(address.port, "");
  assert.equal(address.href, input.implicit);
  assert.equal(address.origin, new URL(input.implicit).origin);
  assert.equal(new URL(input.custom).port, "8443");
});

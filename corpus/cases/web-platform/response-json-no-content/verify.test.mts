import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("an absent 204 body cannot parse as the JSON literal null", async () => {
  const noContent = new Response(null, { status: input.noContent.status });
  assert.equal(noContent.status, 204);
  assert.equal(noContent.ok, expected.ok);
  assert.equal(noContent.body, expected.missingBodyValue);
  await assert.rejects(noContent.json(), { name: expected.noContentError });

  const jsonNull = new Response(input.jsonNull.body, {
    status: input.jsonNull.status,
  });
  assert.equal(jsonNull.status, 200);
  assert.equal(jsonNull.ok, expected.ok);
  assert.ok(jsonNull.body);
  assert.equal(await jsonNull.json(), expected.parsedJsonValue);
});

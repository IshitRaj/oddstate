import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why a JSON.stringify() replacer drops nested fields", () => {
  assert.equal(JSON.stringify(input, ["address"]), '{"address":{}}');
  assert.equal(
    JSON.stringify(input, ["address", "city"]),
    '{"address":{"city":"Bath"},"city":"Depot"}',
  );
  const parcel = { address: { city: input.address.city } };
  assert.equal(JSON.stringify(parcel), '{"address":{"city":"Bath"}}');
});

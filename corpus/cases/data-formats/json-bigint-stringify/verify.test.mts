import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JSON.stringify() throws on BigInt", () => {
  const id = BigInt(input.digits);
  assert.throws(() => JSON.stringify({ id }), TypeError);
  assert.notEqual(String(Number(id)), input.digits);
  const wire = JSON.stringify({ id: id.toString() });
  assert.equal(wire, '{"id":"9007199254740993"}');
  assert.equal(BigInt(JSON.parse(wire).id), id);
});

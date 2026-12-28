import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JSON.stringify() turns a Map into {}", () => {
  const stock = new Map();
  stock.set(input.numeric, 4);
  stock.set(input.text, 9);
  assert.equal(stock.size, 2);
  assert.equal(JSON.stringify(stock), "{}");
  assert.deepEqual(Object.fromEntries(stock), { "1": 9 });
  const wire = JSON.stringify([...stock]);
  assert.equal(wire, '[[1,4],["1",9]]');
  assert.deepEqual(new Map(JSON.parse(wire)), stock);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why Promise.race([]) never settles", async () => {
  const first = Promise.race(input.mirrors);
  assert.equal(
    await Promise.race([first, Promise.resolve("fallback")]),
    "fallback",
  );
  assert.deepEqual(await Promise.all(input.mirrors), []);
  const status = input.mirrors.length === 0 ? "no mirrors" : await first;
  assert.equal(status, "no mirrors");
});

import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("late registration sees state and receives no replayed event", () => {
  const controller = new AbortController();
  const { signal } = controller;
  const reason = new Error(input.reason);
  let earlyCalls = 0;
  let lateCalls = 0;

  signal.addEventListener(
    "abort",
    () => {
      earlyCalls += 1;
    },
    { once: true },
  );
  assert.doesNotThrow(() => signal.throwIfAborted());
  controller.abort(reason);

  signal.addEventListener(
    "abort",
    () => {
      lateCalls += 1;
    },
    { once: true },
  );
  controller.abort(new Error("later reason"));

  assert.equal(signal.aborted, expected.aborted);
  assert.equal(earlyCalls, expected.earlyCalls);
  assert.equal(lateCalls, expected.lateCalls);
  assert.equal(signal.reason, reason);
  assert.throws(
    () => signal.throwIfAborted(),
    (error) => error === reason,
  );
});

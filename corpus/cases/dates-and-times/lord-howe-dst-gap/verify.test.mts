import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("the Lord Howe clock advances by 30 minutes at the spring transition", () => {
  const before = new Date(input.beforeGap);
  const after = new Date(input.afterGap);

  assert.equal(before.getTimezoneOffset(), expected.offsetBeforeInMinutes);
  assert.equal(after.getTimezoneOffset(), expected.offsetAfterInMinutes);
  assert.equal(after.getTime() - before.getTime(), 60_000);
});

test("a time in the gap resolves 30 minutes later on the local clock", () => {
  const resolved = new Date(input.inGap);

  assert.equal(resolved.toISOString(), expected.resolvedInstant);
  assert.equal(resolved.getHours(), expected.resolvedLocalHour);
  assert.equal(resolved.getMinutes(), expected.resolvedLocalMinute);
});

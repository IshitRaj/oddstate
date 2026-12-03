import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

function localClock(time: Date) {
  return { hour: time.getHours(), minute: time.getMinutes() };
}

test("an offsetless repeated local time chooses the earlier instant", () => {
  const earlier = new Date(input.earlier);
  const later = new Date(input.later);
  const offsetless = new Date(input.local);

  assert.equal(earlier.toISOString(), expected.earlier);
  assert.equal(later.toISOString(), expected.later);
  assert.equal(offsetless.getTime(), earlier.getTime());
  assert.equal(later.getTime() - earlier.getTime(), 60 * 60 * 1000);
  assert.deepEqual(localClock(earlier), expected.localClock);
  assert.deepEqual(localClock(later), expected.localClock);
});

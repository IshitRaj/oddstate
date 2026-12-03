import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("unlocking restores an unread body but cannot restore consumed bytes", async () => {
  const unread = new Response(input.body);
  assert.ok(unread.body);
  const lock = unread.body.getReader();
  try {
    assert.equal(unread.bodyUsed, expected.lockedUnread);
    await assert.rejects(unread.text(), TypeError);
  } finally {
    lock.releaseLock();
  }
  assert.equal(await unread.text(), input.body);

  const used = new Response(input.body);
  assert.ok(used.body);
  const reader = used.body.getReader();
  try {
    const chunk = await reader.read();
    assert.equal(chunk.done, false);
    assert.ok(chunk.value);
    assert.equal(new TextDecoder().decode(chunk.value), input.body);
  } finally {
    reader.releaseLock();
  }
  assert.equal(used.body.locked, false);
  assert.equal(used.bodyUsed, expected.disturbed);
  await assert.rejects(used.text(), TypeError);
});

import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import { MessageChannel } from "node:worker_threads";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

class Invoice {
  id: string;
  paidAt: Date;

  constructor(id: string, paidAt: Date) {
    this.id = id;
    this.paidAt = paidAt;
  }

  get label() {
    return "invoice/" + this.id;
  }
}

test("the message keeps a Date field but loses a custom getter", async (context) => {
  const channel = new MessageChannel();
  context.after(() => {
    channel.port1.close();
    channel.port2.close();
  });
  const invoice = new Invoice(input.id, new Date(input.paidAt));
  assert.equal(invoice.label, expected.originalLabel);

  const message = once(channel.port2, "message");
  channel.port1.postMessage(invoice);
  const [received]: unknown[] = await message;
  assert.ok(received && typeof received === "object");
  assert.equal(Object.getPrototypeOf(received), Object.prototype);
  assert.equal(Object.hasOwn(received, "label"), expected.labelPreserved);
  assert.deepEqual(received, { id: input.id, paidAt: new Date(input.paidAt) });
});

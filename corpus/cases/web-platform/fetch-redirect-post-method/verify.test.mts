import assert from "node:assert/strict";
import { test } from "node:test";

import { getGlobalDispatcher, MockAgent, setGlobalDispatcher } from "undici";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("303 drops a POST body while 307 replays it", async (context) => {
  const dispatcher = new MockAgent();
  dispatcher.disableNetConnect();
  const originalDispatcher = getGlobalDispatcher();
  setGlobalDispatcher(dispatcher);
  context.after(async () => {
    setGlobalDispatcher(originalDispatcher);
    await dispatcher.close();
  });

  const pool = dispatcher.get(input.origin);
  for (const [index, { status, from, to }] of input.redirects.entries()) {
    const destination = expected.result[index];
    assert.ok(destination);
    pool
      .intercept({ path: from, method: input.method, body: input.body })
      .reply(status, "", { headers: { location: to } });

    pool
      .intercept({
        path: to,
        method: destination.method,
        ...(destination.body === null ? {} : { body: destination.body }),
      })
      .reply(expected.status, ({ body }) => {
        if (destination.body === null) {
          assert.ok(body == null, "the redirected GET has no body");
        }
        return destination.result;
      });

    const response = await fetch(new URL(from, input.origin), {
      method: input.method,
      body: input.body,
    });
    assert.equal(response.redirected, true);
    assert.equal(response.url, new URL(to, input.origin).href);
    assert.equal(response.status, expected.status);
    assert.equal(await response.text(), destination.result);
  }

  dispatcher.assertNoPendingInterceptors();
});

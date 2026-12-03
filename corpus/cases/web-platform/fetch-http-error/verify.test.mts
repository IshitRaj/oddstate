import assert from "node:assert/strict";
import { test } from "node:test";

import { getGlobalDispatcher, MockAgent, setGlobalDispatcher } from "undici";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("fetch fulfils on HTTP 404 and rejects on a transport failure", async (context) => {
  const dispatcher = new MockAgent();
  dispatcher.disableNetConnect();
  const previousDispatcher = getGlobalDispatcher();
  setGlobalDispatcher(dispatcher);
  context.after(async () => {
    setGlobalDispatcher(previousDispatcher);
    await dispatcher.close();
  });

  const pool = dispatcher.get(input.origin);
  pool
    .intercept({ path: input.path })
    .reply(input.notFound.status, input.notFound.body);
  const transportError = new Error(input.networkError);
  pool.intercept({ path: input.path }).replyWithError(transportError);

  const url = new URL(input.path, input.origin);
  const response = await fetch(url);
  assert.deepEqual(
    { status: response.status, ok: response.ok, body: await response.text() },
    expected.notFound,
  );

  await assert.rejects(fetch(url), {
    name: expected.networkError,
    cause: transportError,
  });
  dispatcher.assertNoPendingInterceptors();
});

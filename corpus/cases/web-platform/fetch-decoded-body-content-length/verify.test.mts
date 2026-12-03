import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { getGlobalDispatcher, MockAgent, setGlobalDispatcher } from "undici";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("the encoded header length differs from the automatically decoded body", async (context) => {
  const dispatcher = new MockAgent();
  dispatcher.disableNetConnect();
  const previous = getGlobalDispatcher();
  setGlobalDispatcher(dispatcher);
  context.after(async () => {
    setGlobalDispatcher(previous);
    await dispatcher.close();
  });

  const compressed = readFileSync(
    new URL("./fixtures/body.bin", import.meta.url),
  );
  const plain = input.line.repeat(input.rows);
  assert.equal(compressed.length, expected.encodedLength);
  const pool = dispatcher.get(input.origin);
  pool.intercept({ path: input.encoded }).reply(200, compressed, {
    headers: {
      "content-encoding": "gzip",
      "content-length": String(compressed.length),
    },
  });
  pool.intercept({ path: input.plain }).reply(200, plain, {
    headers: { "content-length": String(Buffer.byteLength(plain)) },
  });

  for (const [path, length, encoding] of [
    [input.encoded, expected.encodedLength, "gzip"],
    [input.plain, expected.decodedLength, null],
  ] as const) {
    const response = await fetch(new URL(path, input.origin));
    assert.equal(response.headers.get("content-length"), String(length));
    assert.equal(response.headers.get("content-encoding"), encoding);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(bytes.length, expected.decodedLength);
    assert.equal(bytes.toString("utf8"), plain);
  }
  dispatcher.assertNoPendingInterceptors();
});

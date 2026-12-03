import assert from "node:assert/strict";
import { open } from "node:fs/promises";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("only a sequential header read changes where readFile starts", async () => {
  const file = new URL("./fixtures/records.txt", import.meta.url);
  const reads = [
    { position: null, remaining: expected.afterSequentialRead },
    { position: 0, remaining: expected.afterPositionedRead },
  ];

  for (const { position, remaining } of reads) {
    const handle = await open(file, "r");

    try {
      const header = Buffer.alloc(input.headerBytes);
      const { bytesRead } = await handle.read(
        header,
        0,
        header.length,
        position,
      );
      assert.equal(bytesRead, header.length);
      assert.equal(header.toString("ascii"), expected.header);
      assert.equal(await handle.readFile("utf8"), remaining);
    } finally {
      await handle.close();
    }
  }
});

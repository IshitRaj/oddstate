import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("the source is cancelled only after both open tee branches cancel", async () => {
  const cancellations: unknown[] = [];
  const source = new ReadableStream<string>({
    start(controller) {
      controller.enqueue(input.chunk);
    },
    cancel(reason: unknown) {
      cancellations.push(reason);
    },
  });
  const [preview, archive] = source.tee();
  const reader = archive.getReader();

  try {
    let previewFinished = false;
    const previewCancellation = preview.cancel(input.reasons[0]).then(() => {
      previewFinished = true;
    });

    assert.deepEqual(await reader.read(), expected.siblingRead);
    assert.equal(previewFinished, false);
    assert.deepEqual(cancellations, expected.whileSiblingActive);

    await Promise.all([previewCancellation, reader.cancel(input.reasons[1])]);
    assert.equal(previewFinished, true);
    assert.deepEqual(cancellations, expected.sourceCancellations);
  } finally {
    reader.releaseLock();
  }
});

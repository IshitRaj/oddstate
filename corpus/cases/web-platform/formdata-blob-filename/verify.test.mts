import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("multipart encodes a default filename for a bare Blob", async () => {
  const blob = new Blob([input.text], { type: input.type });
  const variants = [
    {
      filename: null,
      name: expected.defaultName,
      disposition: expected.defaultDisposition,
    },
    {
      filename: input.name,
      name: expected.explicitName,
      disposition: expected.explicitDisposition,
    },
  ];

  for (const { filename, name, disposition } of variants) {
    const form = new FormData();
    if (filename === null) {
      form.append(input.field, blob);
    } else {
      form.append(input.field, blob, filename);
    }

    const request = new Request("https://example.test/upload", {
      method: "POST",
      body: form,
    });
    const wireText = await request.clone().text();
    assert.ok(wireText.split("\r\n").includes(disposition));

    const parsed = await request.formData();
    const file = parsed.get(input.field);
    assert.ok(file instanceof File);
    assert.equal(file.name, name);
    assert.equal(file.type, input.type);
    assert.equal(await file.text(), input.text);
  }
});

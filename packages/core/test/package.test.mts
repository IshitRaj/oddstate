import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

test("a consumer can import the built package with only its distribution files", (context) => {
  const project = mkdtempSync(join(tmpdir(), "oddstate-core-consumer-"));
  context.after(() => rmSync(project, { recursive: true, force: true }));

  const core = join(project, "node_modules", "@oddstate", "core");
  mkdirSync(core, { recursive: true });
  cpSync(
    new URL("../package.json", import.meta.url),
    join(core, "package.json"),
  );
  cpSync(new URL("../dist", import.meta.url), join(core, "dist"), {
    recursive: true,
  });

  const consumer = join(project, "consumer.mjs");
  writeFileSync(
    consumer,
    `
    import assert from "node:assert/strict";
    import { getCase, getFixture, searchCases } from "@oddstate/core";

    assert.equal(getCase("date-only-utc").verification.timeZone, "America/Los_Angeles");
    assert.deepEqual(getFixture("utf8-split-sequence", "second-chunk").content,
      new Uint8Array([0x92, 0xa1, 0x42, 0x0a]));
    assert.equal(searchCases("precision")[0].id, "json-integer-precision");
  `,
  );

  const result = spawnSync(process.execPath, [consumer], {
    cwd: project,
    encoding: "utf8",
    timeout: 10_000,
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);

  rmSync(join(core, "dist", "corpus-data.js"));
  writeFileSync(
    consumer,
    `
    import assert from "node:assert/strict";
    import { searchCases } from "@oddstate/core/search";
    assert.equal(searchCases("line feed")[0].id, "utf8-split-sequence");
  `,
  );
  const searchOnly = spawnSync(process.execPath, [consumer], {
    cwd: project,
    encoding: "utf8",
    timeout: 10_000,
  });
  assert.ifError(searchOnly.error);
  assert.equal(searchOnly.status, 0, searchOnly.stderr);
});

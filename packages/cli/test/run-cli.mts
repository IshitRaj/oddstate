import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after } from "node:test";

import manifest from "../package.json" with { type: "json" };

export function isolatedCli() {
  const directory = mkdtempSync(join(tmpdir(), "oddstate-cli-consumer-"));
  after(() => rmSync(directory, { recursive: true, force: true }));

  const cli = join(directory, "node_modules", "oddstate");
  const core = join(directory, "node_modules", "@oddstate", "core");
  copyPackage(new URL("../", import.meta.url), cli);
  copyPackage(new URL("../../core/", import.meta.url), core);
  const executable = join(cli, manifest.bin.oddstate);

  function run(args: string[], expectedStatus = 0) {
    const result = spawnSync(process.execPath, [executable, ...args], {
      cwd: directory,
      timeout: 10_000,
    });
    assert.ifError(result.error);
    assert.equal(result.status, expectedStatus, result.stderr.toString("utf8"));
    if (expectedStatus === 0) {
      assert.equal(result.stderr.length, 0);
    } else {
      assert.equal(result.stdout.length, 0);
    }
    return { stdout: result.stdout, stderr: result.stderr.toString("utf8") };
  }

  function json(args: string[]): unknown {
    const { stdout } = run(["--json", ...args]);
    const output = stdout.toString("utf8");
    assert.ok(output.endsWith("\n"));
    return JSON.parse(output);
  }

  return { directory, executable, run, json };
}

function copyPackage(source: URL, destination: string) {
  mkdirSync(destination, { recursive: true });
  cpSync(new URL("package.json", source), join(destination, "package.json"));
  cpSync(new URL("dist", source), join(destination, "dist"), {
    recursive: true,
  });
}

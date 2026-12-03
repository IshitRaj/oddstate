import { spawnSync } from "node:child_process";
import { run } from "node:test";

import type { Verification } from "@oddstate/schema";

import type { VerifiableCase } from "./load-corpus.mts";
import { readTestOutcome } from "./verification-reporter.mts";

// Node imports the reporter as an ESM module, including on Windows.
const reporter = new URL("./verification-reporter.mts", import.meta.url).href;
const testTimeoutMs = 10_000;

/** Fresh evidence from a successful run with the current verifier. */
export interface CaseVerification {
  caseId: string;
  verification: Verification;
}

export async function verifyCases(
  cases: readonly VerifiableCase[],
  quiet = false,
): Promise<CaseVerification[]> {
  const nodeVersion = process.versions.node;
  const nodeMajor = Number(nodeVersion.split(".")[0]);
  const results: CaseVerification[] = [];

  for (const { metadata, testFile, scenarioHash } of cases) {
    const { minimumMajor } = metadata.compatibility;

    if (nodeMajor < minimumMajor) {
      console.error(`${testFile}: Requires Node ${minimumMajor} or newer`);
      continue;
    }

    const configuredTimeZone = metadata.verification.timeZone;
    const timeZone = configuredTimeZone ?? "Etc/UTC";
    const tzdataVersion = process.versions.tz;

    if (configuredTimeZone && !tzdataVersion) {
      console.error(`${testFile}: Node did not report a tzdata version`);
      continue;
    }

    const outcome = await runCaseTests(testFile, timeZone);

    if (!outcome.passed) {
      console.error(
        `${testFile} (${timeZone}): Verification requires at least one passing test and no failures, skips or TODOs`,
      );

      if (outcome.diagnostics) {
        console.error(outcome.diagnostics);
      }

      continue;
    }

    // The test subprocess uses this Node executable on the same host.
    const evidence: Verification["evidence"] = {
      date: new Date().toISOString().slice(0, 10),
      nodeVersion,
      platform: process.platform,
      architecture: process.arch,
      scenarioHash,
    };
    const verification: Verification = { evidence };

    if (configuredTimeZone) {
      verification.timeZone = configuredTimeZone;
      evidence.tzdataVersion = tzdataVersion;
    }

    results.push({ caseId: metadata.id, verification });
  }

  if (!quiet) {
    const singleCase = cases.length === 1 ? cases[0] : undefined;
    const target = singleCase
      ? ` (${singleCase.metadata.id}, ${singleCase.metadata.verification.timeZone ?? "Etc/UTC"})`
      : "";

    console.log(
      `Verified ${results.length} of ${cases.length} cases${target} on Node ${nodeVersion} (${process.platform}/${process.arch}).`,
    );
  }

  return results;
}

async function runCaseTests(testFile: string, timeZone: string) {
  const env = verificationEnvironment(timeZone);

  // A Node test worker needs an external launcher to start another test run.
  if (!process.env.NODE_TEST_CONTEXT && supportsTestEnvironment()) {
    return readTestOutcome(
      run({
        files: [testFile],
        isolation: "process",
        timeout: testTimeoutMs,
        env,
      }),
    );
  }

  const result = spawnSync(
    process.execPath,
    [
      "--test",
      `--test-reporter=${reporter}`,
      `--test-timeout=${testTimeoutMs}`,
      testFile,
    ],
    {
      encoding: "utf8",
      env,
      stdio: ["ignore", "pipe", "pipe", "pipe"],
      timeout: testTimeoutMs + 2_000,
      killSignal: "SIGKILL",
      maxBuffer: 1024 * 1024,
    },
  );

  // The reporter confirms that real tests ran. A zero process exit alone is insufficient.
  if (result.status === 0 && result.output[3] === "verified\n") {
    return { passed: true, diagnostics: "" };
  }

  const diagnostics = [result.stdout, result.stderr];

  if (result.error) {
    diagnostics.push(result.error.message);
  } else if (result.signal) {
    diagnostics.push(`Test process ended with ${result.signal}`);
  }

  return {
    passed: false,
    diagnostics: diagnostics.filter(Boolean).join("\n").trimEnd(),
  };
}

function supportsTestEnvironment(): boolean {
  // Older supported versions need a launcher process for a clean environment.
  const [major = 0, minor = 0] = process.versions.node.split(".").map(Number);

  if (major === 24) {
    return minor >= 14;
  }
  if (major === 25) {
    return minor >= 6;
  }

  return major >= 26;
}

function verificationEnvironment(timeZone: string): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { TZ: timeZone };

  // Preserve only the OS variables needed for temporary files and Windows process startup.
  for (const key of ["TMPDIR", "TMP", "TEMP", "SystemRoot"]) {
    const value = process.env[key];

    if (value !== undefined) {
      env[key] = value;
    }
  }

  return env;
}

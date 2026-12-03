import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { loadCorpus } from "../corpus/load-corpus.mts";
import {
  artifactNames,
  checkArtifacts,
  checkoutCommit,
  checksumFile,
  checksums,
  evidenceFile,
  inspectArtifact,
  sourceFingerprint,
  version,
} from "./artifacts.mts";
import type { ReleaseEvidence } from "./artifacts.mts";
import { corpusRoot, workspace } from "./build-packages.mts";

const [target, ...extra] = process.argv.slice(2);
if (extra.length || target?.startsWith("-")) {
  throw new Error("Usage: pnpm release:verify [artifact-directory]");
}

const directory = resolve(
  target ?? join(workspace, "artifacts", `oddstate-v${version}`),
);
assert.equal(
  readFileSync(join(directory, checksumFile), "utf8"),
  checksums(directory),
  "Release artifact checksum mismatch",
);
const evidence: ReleaseEvidence = JSON.parse(
  readFileSync(join(directory, evidenceFile), "utf8"),
);

assert.equal(
  evidence.version,
  version,
  "Release version differs from the checkout",
);
assert.equal(
  evidence.commit,
  checkoutCommit(),
  "Release commit differs from the checkout",
);
assert.equal(
  evidence.sourceSha256,
  sourceFingerprint(),
  "Release inputs differ from the checkout",
);
assert.deepEqual(
  evidence.cases.map(({ caseId, verification }) => [
    caseId,
    verification.evidence.scenarioHash,
  ]),
  loadCorpus(corpusRoot).cases.map(({ metadata, scenarioHash }) => [
    metadata.id,
    scenarioHash,
  ]),
  "Fresh verification evidence is incomplete or belongs to different cases",
);
const artifacts = {
  core: inspectArtifact(directory, artifactNames.core),
  cli: inspectArtifact(directory, artifactNames.cli),
  skill: inspectArtifact(directory, artifactNames.skill),
};
assert.deepEqual(
  artifacts,
  evidence.artifacts,
  "Artifact inventory differs from the verified build",
);
checkArtifacts(artifacts);
console.log(
  `Verified Oddstate v${version} archives and evidence at ${directory}`,
);

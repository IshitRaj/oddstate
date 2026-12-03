import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { verifiedProofData } from "./verified-proof-data";

const repositoryUrl = "https://github.com/IshitRaj/oddstate";
const contributeDocRelativePath = "corpus/README.md";
const contributeHeading = "## Contribute a case";

const candidateContributeDocPaths = [
  path.resolve(process.cwd(), "../../", contributeDocRelativePath),
  path.resolve(process.cwd(), contributeDocRelativePath),
];

const contributeDocPath = candidateContributeDocPaths.find((candidate) =>
  existsSync(candidate),
);

if (!contributeDocPath) {
  throw new Error(
    `Could not locate canonical contribution guide: ${contributeDocRelativePath}`,
  );
}

const contributeDocContent = readFileSync(contributeDocPath, "utf8");

if (!contributeDocContent.includes(contributeHeading)) {
  throw new Error(
    `Expected heading "${contributeHeading}" in ${contributeDocRelativePath}.`,
  );
}

// Build-time verified repository metadata and live corpus count for the homepage closing section.
export const openSourceData = {
  totalCases: verifiedProofData.totalCases,
  repositoryUrl,
  contributeUrl: "/contribute",
} as const;

export type OpenSourceData = typeof openSourceData;

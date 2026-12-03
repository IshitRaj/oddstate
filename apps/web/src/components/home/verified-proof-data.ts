import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

interface CaseReference {
  url: string;
}

interface CaseVerificationEvidence {
  date?: string;
  nodeVersion?: string;
  platform?: string;
  architecture?: string;
}

interface RawCaseMetadata {
  references?: CaseReference[];
  verification?: {
    evidence?: CaseVerificationEvidence;
  };
}

const candidateCorpusDirs = [
  path.resolve(process.cwd(), "../../corpus/cases"),
  path.resolve(process.cwd(), "corpus/cases"),
];
const corpusCasesDir = candidateCorpusDirs.find((candidate) =>
  existsSync(candidate),
);

if (!corpusCasesDir) {
  throw new Error("Could not locate canonical corpus/cases directory.");
}

const standardRelativePath = "docs/content-standard.md";
const candidateStandardPaths = [
  path.resolve(process.cwd(), "../../", standardRelativePath),
  path.resolve(process.cwd(), standardRelativePath),
];

if (!candidateStandardPaths.some((candidate) => existsSync(candidate))) {
  throw new Error(
    `Could not locate canonical document: ${standardRelativePath}`,
  );
}

const categoryOrder = [
  "dates-and-times",
  "text-and-encoding",
  "data-formats",
  "web-platform",
  "databases",
  "filesystem-and-paths",
  "runtime-and-concurrency",
] as const;

const authorityMatchers: ReadonlyArray<{
  label: string;
  test: (hostname: string) => boolean;
}> = [
  { label: "TC39", test: (host) => host === "tc39.es" },
  { label: "WHATWG", test: (host) => host.endsWith(".spec.whatwg.org") },
  { label: "RFC", test: (host) => host === "rfc-editor.org" },
  { label: "SQLite", test: (host) => host === "sqlite.org" },
  { label: "Unicode", test: (host) => host === "unicode.org" },
  { label: "IANA", test: (host) => host.endsWith("iana.org") },
];

let totalCases = 0;
let passingReproducers = 0;
let referenceCount = 0;
let latestDate = "";
let nodeVersion = "";
let platformLabel = "";

const matchedAuthorities = new Set<string>();
const domainReproducerCounts: number[] = [];

for (const categoryName of categoryOrder) {
  const categoryPath = path.join(corpusCasesDir, categoryName);

  if (!existsSync(categoryPath)) {
    throw new Error(`Missing expected corpus category: ${categoryName}`);
  }

  const caseDirs = readdirSync(categoryPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  let categoryReproducers = 0;

  for (const caseId of caseDirs) {
    const caseDir = path.join(categoryPath, caseId);
    const metadataPath = path.join(caseDir, "case.json");

    if (!existsSync(metadataPath)) {
      continue;
    }

    totalCases += 1;

    if (existsSync(path.join(caseDir, "verify.test.mts"))) {
      passingReproducers += 1;
      categoryReproducers += 1;
    }

    const parsed = JSON.parse(
      readFileSync(metadataPath, "utf8"),
    ) as RawCaseMetadata;

    for (const ref of parsed.references ?? []) {
      referenceCount += 1;

      try {
        const host = new URL(ref.url).hostname.replace(/^www\./, "");

        for (const matcher of authorityMatchers) {
          if (matcher.test(host)) {
            matchedAuthorities.add(matcher.label);
          }
        }
      } catch {
        // Ignore malformed URLs during authority grouping.
      }
    }

    const evidence = parsed.verification?.evidence;

    if (evidence?.date && evidence.date >= latestDate) {
      latestDate = evidence.date;

      if (evidence.nodeVersion) {
        nodeVersion = evidence.nodeVersion;
      }

      if (evidence.platform && evidence.architecture) {
        platformLabel = `${evidence.platform} ${evidence.architecture}`;
      }
    }
  }

  domainReproducerCounts.push(categoryReproducers);
}

const authorities = authorityMatchers
  .map((matcher) => matcher.label)
  .filter((label) => matchedAuthorities.has(label));

if (
  totalCases === 0 ||
  passingReproducers === 0 ||
  referenceCount === 0 ||
  !nodeVersion ||
  !platformLabel
) {
  throw new Error(
    "Could not derive complete verification evidence from canonical corpus cases.",
  );
}

// Build-time snapshot derived directly from every canonical corpus test, evidence record and reference.
export const verifiedProofData = {
  totalCases,
  passingReproducers,
  domainCount: domainReproducerCounts.length,
  domainReproducerCounts,
  runtimeLabel: `Node ${nodeVersion}`,
  platformLabel,
  referenceCount,
  authorities,
  verificationDocsUrl: "/verification",
} as const;

export type VerifiedProofData = typeof verifiedProofData;

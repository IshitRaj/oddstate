import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  getCase,
  getFixture,
  getRelatedCases,
  listCases,
  listCategories,
} from "@oddstate/core";
import type { CaseSummary, EdgeCase } from "@oddstate/core";
import {
  casePath,
  categoryPath,
  getCategoryAccent,
  preferredCategoryOrder,
  repoCaseUrl,
} from "./routes";
import type { CategoryAccent, CategoryId } from "./routes";

export interface SerializedFixture {
  id: string;
  file: string;
  format: "json" | "text" | "binary";
  role: "input" | "expected";
  description: string;
  byteLength: number;
  textContent: string | null;
  base64Content: string;
  hexLines: string[];
  hasSpecialWhitespace: boolean;
  lineEndingLabel: "CRLF" | "LF" | "none";
}

export interface CategoryOverview {
  id: CategoryId;
  title: string;
  description: string;
  accent: CategoryAccent;
  href: string;
  caseCount: number;
  fixtureCount: number;
  authorities: string[];
  cases: CaseSummary[];
}

export type SourceAccent = "iris" | "glacier" | "bubblegum";

export interface ResolvedReference {
  title: string;
  url: string;
  kind: "specification" | "documentation" | "source-data";
  sourceLabel: string;
  sourceHost: string;
  accent: SourceAccent;
}

export interface CasePrimarySourceSummary {
  label: string;
  accent: SourceAccent;
}

export interface CasePageData {
  edgeCase: EdgeCase;
  categoryTitle: string;
  categoryDescription: string;
  categoryAccent: CategoryAccent;
  categoryHref: string;
  references: ResolvedReference[];
  primarySources: CasePrimarySourceSummary[];
  fixtures: SerializedFixture[];
  reproducerSource: string;
  reproducerTestPath: string;
  reproducerCommand: string;
  relatedCases: Array<CaseSummary & { categoryTitle: string; href: string }>;
  previousCase: { id: string; title: string; href: string } | null;
  nextCase: { id: string; title: string; href: string } | null;
  githubUrl: string;
}

export interface FixtureCatalogEntry extends SerializedFixture {
  caseId: string;
  caseTitle: string;
  caseHref: string;
  category: CategoryId;
  categoryTitle: string;
  categoryAccent: CategoryAccent;
}

export interface DomainVerificationRow {
  id: CategoryId;
  title: string;
  accent: CategoryAccent;
  href: string;
  caseCount: number;
  fixtureCount: number;
  timeZoneCount: number;
  referenceCount: number;
}

export interface CorpusVerificationSummary {
  totalCases: number;
  totalFixtures: number;
  totalReferences: number;
  domainCount: number;
  fixtureFormats: { json: number; text: number; binary: number };
  recordedDates: string[];
  latestDate: string;
  nodeVersions: string[];
  minimumNodeMajor: number;
  platforms: string[];
  tzdataVersions: string[];
  namedTimeZones: string[];
  authorities: string[];
  domains: DomainVerificationRow[];
}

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
  { label: "Node.js", test: (host) => host === "nodejs.org" },
  { label: "IEEE / POSIX", test: (host) => host === "pubs.opengroup.org" },
];

function describeReferenceSource(url: string): {
  label: string;
  host: string;
  accent: SourceAccent;
} {
  let host: string;
  let pathname: string;

  try {
    const parsed = new URL(url);
    host = parsed.hostname.replace(/^www\./, "");
    pathname = parsed.pathname.toLowerCase();
  } catch {
    return { label: "External source", host: "", accent: "iris" };
  }

  if (host === "tc39.es") {
    return { label: "TC39", host, accent: "iris" };
  }

  if (host.endsWith(".spec.whatwg.org") || host === "whatwg.org") {
    return { label: "WHATWG", host, accent: "glacier" };
  }

  if (host === "rfc-editor.org") {
    return { label: "RFC Editor", host, accent: "bubblegum" };
  }

  if (host === "datatracker.ietf.org") {
    return { label: "IETF", host, accent: "bubblegum" };
  }

  if (host === "unicode.org") {
    return { label: "Unicode", host, accent: "glacier" };
  }

  if (host === "iana.org" || host.endsWith(".iana.org")) {
    return { label: "IANA", host, accent: "iris" };
  }

  if (host === "sqlite.org") {
    return { label: "SQLite", host, accent: "bubblegum" };
  }

  if (host === "nodejs.org") {
    return { label: "Node.js", host, accent: "glacier" };
  }

  if (host === "pubs.opengroup.org") {
    return { label: "IEEE / POSIX", host, accent: "iris" };
  }

  if (host === "csv.js.org") {
    return { label: "CSV Parse", host, accent: "glacier" };
  }

  if (host === "learn.microsoft.com") {
    return { label: "Microsoft Learn", host, accent: "iris" };
  }

  if (host === "datacenter.iers.org") {
    return { label: "IERS", host, accent: "iris" };
  }

  if (host === "gdal.org") {
    return { label: "GDAL", host, accent: "glacier" };
  }

  if (host === "raw.githubusercontent.com") {
    if (pathname.startsWith("/unicode-org/")) {
      return { label: "Unicode CLDR", host, accent: "glacier" };
    }
  }

  if (host === "github.com") {
    if (pathname.startsWith("/nodejs/undici/")) {
      return { label: "Undici", host, accent: "glacier" };
    }

    if (pathname.startsWith("/nodejs/")) {
      return { label: "Node.js", host, accent: "glacier" };
    }

    if (pathname.startsWith("/whatwg/")) {
      return { label: "WHATWG", host, accent: "glacier" };
    }

    if (pathname.startsWith("/adaltas/node-csv-parse/")) {
      return { label: "CSV Parse", host, accent: "glacier" };
    }

    if (pathname.startsWith("/the-tcpdump-group/libpcap/")) {
      return { label: "libpcap", host, accent: "bubblegum" };
    }
  }

  return { label: host || "External source", host, accent: "iris" };
}

function resolveCorpusCasesDir(): string {
  const candidates = [
    path.resolve(process.cwd(), "../../corpus/cases"),
    path.resolve(process.cwd(), "corpus/cases"),
  ];
  const found = candidates.find((candidate) => existsSync(candidate));

  if (!found) {
    throw new Error("Could not locate canonical corpus/cases directory.");
  }

  return found;
}

const corpusCasesDir = resolveCorpusCasesDir();

function formatHexDump(bytes: Uint8Array): string[] {
  const lines: string[] = [];

  for (let offset = 0; offset < bytes.length; offset += 16) {
    const slice = bytes.subarray(offset, offset + 16);
    const offsetLabel = offset.toString(16).padStart(4, "0");
    const hexColumns: string[] = [];

    for (let i = 0; i < 16; i += 1) {
      const byte = slice[i];
      hexColumns.push(
        byte === undefined ? "  " : byte.toString(16).padStart(2, "0"),
      );
    }

    const left = hexColumns.slice(0, 8).join(" ");
    const right = hexColumns.slice(8, 16).join(" ");
    const ascii = Array.from(slice, (byte) =>
      byte >= 0x20 && byte <= 0x7e ? String.fromCharCode(byte) : ".",
    ).join("");

    lines.push(`${offsetLabel}  ${left}  ${right}  |${ascii}|`);
  }

  return lines;
}

function detectLineEnding(text: string): "CRLF" | "LF" | "none" {
  if (text.includes("\r\n")) {
    return "CRLF";
  }

  if (text.includes("\n")) {
    return "LF";
  }

  return "none";
}

function detectSpecialWhitespace(text: string): boolean {
  return (
    text.includes("\r\n") ||
    text.includes("\t") ||
    text.startsWith("\uFEFF") ||
    /[\u00A0\u1680\u180E\u2000-\u200D\u2028\u2029\u202F\u205F\u3000]/.test(text)
  );
}

function serializeFixture(
  caseId: string,
  fixtureId: string,
): SerializedFixture {
  const fixture = getFixture(caseId, fixtureId);

  if (!fixture) {
    throw new Error(
      `Missing fixture "${fixtureId}" for case "${caseId}" in @oddstate/core.`,
    );
  }

  if (fixture.format === "binary") {
    const buffer = Buffer.from(fixture.content);

    return {
      id: fixture.id,
      file: fixture.file,
      format: "binary",
      role: fixture.role,
      description: fixture.description,
      byteLength: fixture.content.byteLength,
      textContent: null,
      base64Content: buffer.toString("base64"),
      hexLines: formatHexDump(fixture.content),
      hasSpecialWhitespace: false,
      lineEndingLabel: "none",
    };
  }

  const buffer = Buffer.from(fixture.content, "utf8");

  return {
    id: fixture.id,
    file: fixture.file,
    format: fixture.format,
    role: fixture.role,
    description: fixture.description,
    byteLength: buffer.byteLength,
    textContent: fixture.content,
    base64Content: buffer.toString("base64"),
    hexLines: [],
    hasSpecialWhitespace: detectSpecialWhitespace(fixture.content),
    lineEndingLabel: detectLineEnding(fixture.content),
  };
}

function extractAuthorities(urls: readonly string[]): string[] {
  const matched = new Set<string>();

  for (const url of urls) {
    try {
      const host = new URL(url).hostname.replace(/^www\./, "");

      for (const matcher of authorityMatchers) {
        if (matcher.test(host)) {
          matched.add(matcher.label);
        }
      }
    } catch {
      // Ignore unparseable URLs.
    }
  }

  return authorityMatchers
    .map((matcher) => matcher.label)
    .filter((label) => matched.has(label));
}

const rawCategories = listCategories();
const categoryById = new Map(
  rawCategories.map((category) => [category.id, category]),
);

export function getOrderedCategories(): CategoryOverview[] {
  const orderedIds: CategoryId[] = [
    ...preferredCategoryOrder.filter((id) => categoryById.has(id)),
  ];

  return orderedIds.map((id) => {
    const spec = categoryById.get(id);

    if (!spec) {
      throw new Error(`Expected category "${id}" in corpus.`);
    }

    const cases = listCases({ category: id });
    let fixtureCount = 0;
    const referenceUrls: string[] = [];

    for (const summary of cases) {
      const full = getCase(summary.id);

      if (full) {
        fixtureCount += full.fixtures.length;

        for (const ref of full.references) {
          referenceUrls.push(ref.url);
        }
      }
    }

    return {
      id,
      title: spec.title,
      description: spec.description,
      accent: getCategoryAccent(id),
      href: categoryPath(id),
      caseCount: cases.length,
      fixtureCount,
      authorities: extractAuthorities(referenceUrls),
      cases,
    };
  });
}

export function getCategoryOverview(id: string): CategoryOverview | undefined {
  return getOrderedCategories().find((category) => category.id === id);
}

export function getAllCaseIds(): string[] {
  return listCases().map((item) => item.id);
}

export function getCasePageData(caseId: string): CasePageData | undefined {
  const edgeCase = getCase(caseId);

  if (!edgeCase) {
    return undefined;
  }

  const category = categoryById.get(edgeCase.category);

  if (!category) {
    throw new Error(
      `Case "${caseId}" references unknown category "${edgeCase.category}".`,
    );
  }

  const categoryCases = listCases({ category: edgeCase.category });
  const currentIndex = categoryCases.findIndex((item) => item.id === caseId);
  const previousSummary =
    currentIndex > 0 ? categoryCases[currentIndex - 1] : undefined;
  const nextSummary =
    currentIndex >= 0 && currentIndex < categoryCases.length - 1
      ? categoryCases[currentIndex + 1]
      : undefined;

  const fixtures = edgeCase.fixtures.map((fixture) =>
    serializeFixture(edgeCase.id, fixture.id),
  );

  const reproducerTestPath = `corpus/cases/${edgeCase.category}/${edgeCase.id}/verify.test.mts`;
  const reproducerDiskPath = path.join(
    corpusCasesDir,
    edgeCase.category,
    edgeCase.id,
    "verify.test.mts",
  );

  if (!existsSync(reproducerDiskPath)) {
    throw new Error(
      `Missing canonical reproducer file at ${reproducerTestPath}.`,
    );
  }

  const reproducerSource = readFileSync(reproducerDiskPath, "utf8").trimEnd();
  const references: ResolvedReference[] = edgeCase.references.map((ref) => {
    const source = describeReferenceSource(ref.url);

    return {
      title: ref.title,
      url: ref.url,
      kind: ref.kind,
      sourceLabel: source.label,
      sourceHost: source.host,
      accent: source.accent,
    };
  });

  const seenSources = new Set<string>();
  const primarySources: CasePrimarySourceSummary[] = [];

  for (const ref of references) {
    if (!seenSources.has(ref.sourceLabel)) {
      seenSources.add(ref.sourceLabel);
      primarySources.push({ label: ref.sourceLabel, accent: ref.accent });
    }
  }

  const related = getRelatedCases(edgeCase.id).map((summary) => ({
    ...summary,
    categoryTitle:
      categoryById.get(summary.category)?.title ?? summary.category,
    href: casePath(summary.id),
  }));

  return {
    edgeCase,
    categoryTitle: category.title,
    categoryDescription: category.description,
    categoryAccent: getCategoryAccent(edgeCase.category),
    categoryHref: categoryPath(edgeCase.category),
    references,
    primarySources,
    fixtures,
    reproducerSource,
    reproducerTestPath,
    reproducerCommand: `pnpm corpus:verify --case ${edgeCase.id}`,
    relatedCases: related,
    previousCase: previousSummary
      ? {
          id: previousSummary.id,
          title: previousSummary.title,
          href: casePath(previousSummary.id),
        }
      : null,
    nextCase: nextSummary
      ? {
          id: nextSummary.id,
          title: nextSummary.title,
          href: casePath(nextSummary.id),
        }
      : null,
    githubUrl: repoCaseUrl(edgeCase.category, edgeCase.id),
  };
}

export function getAllFixtureEntries(): FixtureCatalogEntry[] {
  const categories = getOrderedCategories();
  const entries: FixtureCatalogEntry[] = [];

  for (const category of categories) {
    for (const summary of category.cases) {
      const full = getCase(summary.id);

      if (!full) {
        continue;
      }

      for (const descriptor of full.fixtures) {
        const serialized = serializeFixture(full.id, descriptor.id);
        entries.push({
          ...serialized,
          caseId: full.id,
          caseTitle: full.title,
          caseHref: casePath(full.id),
          category: category.id,
          categoryTitle: category.title,
          categoryAccent: category.accent,
        });
      }
    }
  }

  return entries;
}

export function getCorpusVerificationSummary(): CorpusVerificationSummary {
  const categories = getOrderedCategories();
  const dates = new Set<string>();
  const nodeVersions = new Set<string>();
  const platforms = new Set<string>();
  const tzdataVersions = new Set<string>();
  const timeZones = new Set<string>();
  const allReferenceUrls: string[] = [];
  const fixtureFormats = { json: 0, text: 0, binary: 0 };

  let totalCases = 0;
  let totalFixtures = 0;
  let totalReferences = 0;
  let minimumNodeMajor = Number.POSITIVE_INFINITY;

  const domains: DomainVerificationRow[] = categories.map((category) => {
    let domainFixtures = 0;
    let domainTimeZones = 0;
    let domainReferences = 0;

    for (const summary of category.cases) {
      const full = getCase(summary.id);

      if (!full) {
        continue;
      }

      totalCases += 1;
      domainFixtures += full.fixtures.length;
      totalFixtures += full.fixtures.length;
      domainReferences += full.references.length;
      totalReferences += full.references.length;

      if (full.compatibility.minimumMajor < minimumNodeMajor) {
        minimumNodeMajor = full.compatibility.minimumMajor;
      }

      for (const fixture of full.fixtures) {
        fixtureFormats[fixture.format] += 1;
      }

      for (const ref of full.references) {
        allReferenceUrls.push(ref.url);
      }

      const { evidence, timeZone } = full.verification;
      dates.add(evidence.date);
      nodeVersions.add(evidence.nodeVersion);
      platforms.add(`${evidence.platform} ${evidence.architecture}`);

      if (evidence.tzdataVersion) {
        tzdataVersions.add(evidence.tzdataVersion);
      }

      if (timeZone) {
        timeZones.add(timeZone);
        domainTimeZones += 1;
      }
    }

    return {
      id: category.id,
      title: category.title,
      accent: category.accent,
      href: category.href,
      caseCount: category.caseCount,
      fixtureCount: domainFixtures,
      timeZoneCount: domainTimeZones,
      referenceCount: domainReferences,
    };
  });

  const sortedDates = Array.from(dates).sort();
  const latestDate = sortedDates[sortedDates.length - 1] ?? "";

  return {
    totalCases,
    totalFixtures,
    totalReferences,
    domainCount: categories.length,
    fixtureFormats,
    recordedDates: sortedDates,
    latestDate,
    nodeVersions: Array.from(nodeVersions).sort(),
    minimumNodeMajor: Number.isFinite(minimumNodeMajor) ? minimumNodeMajor : 24,
    platforms: Array.from(platforms).sort(),
    tzdataVersions: Array.from(tzdataVersions).sort(),
    namedTimeZones: Array.from(timeZones).sort(),
    authorities: extractAuthorities(allReferenceUrls),
    domains,
  };
}

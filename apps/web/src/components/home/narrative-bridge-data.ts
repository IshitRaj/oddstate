import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export type SourceAccent = "glacier" | "bubblegum" | "iris";

export interface PrimarySourceSite {
  id: string;
  name: string;
  href: string;
  accent: SourceAccent;
}

interface RawCaseReference {
  url: string;
}

interface RawCaseMetadata {
  references?: RawCaseReference[];
}

interface SourceDefinition {
  id: string;
  name: string;
  href: string;
  matchHost: string;
  accent: SourceAccent;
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

// Collect all hostnames actually cited in the canonical corpus so we never list an uncited source.
const citedHosts = new Set<string>();

for (const category of readdirSync(corpusCasesDir, { withFileTypes: true })) {
  if (!category.isDirectory()) {
    continue;
  }

  const categoryDir = path.join(corpusCasesDir, category.name);

  for (const entry of readdirSync(categoryDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue;
    }

    const metadataPath = path.join(categoryDir, entry.name, "case.json");

    if (!existsSync(metadataPath)) {
      continue;
    }

    const parsed = JSON.parse(
      readFileSync(metadataPath, "utf8"),
    ) as RawCaseMetadata;

    for (const ref of parsed.references ?? []) {
      try {
        citedHosts.add(new URL(ref.url).hostname.replace(/^www\./, ""));
      } catch {
        // Ignore malformed URLs while collecting cited source hosts.
      }
    }
  }
}

const definitions: readonly SourceDefinition[] = [
  {
    id: "tc39",
    name: "TC39",
    href: "https://tc39.es/",
    matchHost: "tc39.es",
    accent: "iris",
  },
  {
    id: "whatwg",
    name: "WHATWG",
    href: "https://whatwg.org/",
    matchHost: "spec.whatwg.org",
    accent: "glacier",
  },
  {
    id: "rfc",
    name: "RFC Editor",
    href: "https://www.rfc-editor.org/",
    matchHost: "rfc-editor.org",
    accent: "bubblegum",
  },
  {
    id: "unicode",
    name: "Unicode",
    href: "https://www.unicode.org/",
    matchHost: "unicode.org",
    accent: "glacier",
  },
  {
    id: "iana",
    name: "IANA",
    href: "https://www.iana.org/time-zones",
    matchHost: "iana.org",
    accent: "iris",
  },
  {
    id: "sqlite",
    name: "SQLite",
    href: "https://www.sqlite.org/",
    matchHost: "sqlite.org",
    accent: "bubblegum",
  },
  {
    id: "nodejs",
    name: "Node.js",
    href: "https://nodejs.org/",
    matchHost: "nodejs.org",
    accent: "glacier",
  },
];

// Build-time verified primary standards bodies and documentation sites cited by the corpus.
export const primarySourceSites: readonly PrimarySourceSite[] = definitions.map(
  (def) => {
    let matched = false;

    for (const host of citedHosts) {
      if (host === def.matchHost || host.endsWith(`.${def.matchHost}`)) {
        matched = true;
        break;
      }
    }

    if (!matched) {
      throw new Error(
        `Primary source "${def.name}" (${def.matchHost}) was not found in corpus references.`,
      );
    }

    return {
      id: def.id,
      name: def.name,
      href: def.href,
      accent: def.accent,
    };
  },
);

import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

import categoriesJson from "../../../../../corpus/categories.json";

export type CategoryId =
  | "data-formats"
  | "databases"
  | "dates-and-times"
  | "filesystem-and-paths"
  | "runtime-and-concurrency"
  | "text-and-encoding"
  | "web-platform";

export type CategoryAccent = "iris" | "glacier" | "bubblegum";

export interface CollectionCategory {
  id: CategoryId;
  title: string;
  accent: CategoryAccent;
  caseCount: number;
  categoryUrl: string;
}

export interface CollectionCaseRef {
  id: string;
  categoryId: CategoryId;
  caseUrl: string;
}

export interface CorpusAtlasData {
  totalCases: number;
  categories: CollectionCategory[];
  allCases: CollectionCaseRef[];
}

interface RawCategoryEntry {
  id: string;
  title: string;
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

// Editorial ordering grouping complementary domains with balanced Digital Curiosity accents.
const categoryOrder: Array<{ id: CategoryId; accent: CategoryAccent }> = [
  { id: "dates-and-times", accent: "bubblegum" },
  { id: "text-and-encoding", accent: "iris" },
  { id: "data-formats", accent: "glacier" },
  { id: "web-platform", accent: "iris" },
  { id: "databases", accent: "glacier" },
  { id: "filesystem-and-paths", accent: "bubblegum" },
  { id: "runtime-and-concurrency", accent: "iris" },
];

const categoryMetadataMap = new Map(
  (categoriesJson as RawCategoryEntry[]).map((entry) => [entry.id, entry]),
);

const allCases: CollectionCaseRef[] = [];

const categories: CollectionCategory[] = categoryOrder.map(({ id, accent }) => {
  const metadata = categoryMetadataMap.get(id);

  if (!metadata) {
    throw new Error(`Category "${id}" is missing from corpus/categories.json.`);
  }

  const categoryDir = path.join(corpusCasesDir, id);
  const caseIds = readdirSync(categoryDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  for (const caseId of caseIds) {
    allCases.push({
      id: caseId,
      categoryId: id,
      caseUrl: `/cases/${caseId}`,
    });
  }

  return {
    id,
    title: metadata.title,
    accent,
    caseCount: caseIds.length,
    categoryUrl: `/categories/${id}`,
  };
});

if (categories.length !== categoriesJson.length) {
  throw new Error(
    "Collection categories must match every category in corpus/categories.json.",
  );
}

// Build-time snapshot of all canonical categories and case references for client exploration.
export const corpusAtlasData: CorpusAtlasData = {
  totalCases: allCases.length,
  categories,
  allCases,
};

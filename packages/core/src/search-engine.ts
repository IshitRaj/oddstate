import type { CaseMetadata, Category } from "./types.js";

export type CaseSummary = Pick<
  CaseMetadata,
  "id" | "title" | "summary" | "category"
>;

export interface CaseFilters {
  category?: Category["id"];
  nodeMajor?: number;
}

export interface SearchDocument {
  summary: CaseSummary;
  minimumMajor: number;
  terms: [word: string, weight: number][];
}

export function summarize({
  id,
  title,
  summary,
  category,
}: CaseMetadata): CaseSummary {
  return { id, title, summary, category };
}

export function prepareSearchDocument(
  metadata: CaseMetadata,
  markdown: string,
): SearchDocument {
  const terms = new Map<string, number>();

  // Later fields take precedence when the same term occurs in multiple fields.
  for (const { id } of metadata.fixtures) {
    for (const term of tokenize(id)) {
      terms.set(term, 1);
    }
  }
  for (const term of tokenize(markdown)) {
    terms.set(term, 1);
  }
  for (const term of tokenize(metadata.summary)) {
    terms.set(term, 2);
  }
  for (const term of tokenize(`${metadata.id} ${metadata.title}`)) {
    terms.set(term, 3);
  }

  return {
    summary: summarize(metadata),
    minimumMajor: metadata.compatibility.minimumMajor,
    terms: [...terms],
  };
}

export function createSearch(documents: readonly SearchDocument[]) {
  const index = documents.map(({ summary, minimumMajor, terms }) => {
    const variantWeights = new Map<string, number>();
    for (const [word, weight] of terms) {
      const relaxedWord = relaxWord(word);
      if (relaxedWord === word) {
        continue;
      }

      const existingWeight = variantWeights.get(relaxedWord) ?? 0;
      if (weight > existingWeight) {
        variantWeights.set(relaxedWord, weight);
      }
    }

    return { summary, minimumMajor, terms: new Map(terms), variantWeights };
  });

  return function search(
    query: string,
    filters: CaseFilters = {},
  ): CaseSummary[] {
    validateFilters(filters);

    const queryTerms = [...new Set(tokenize(query))];

    if (queryTerms.length === 0) {
      return [];
    }

    const candidates = index.filter(({ summary, minimumMajor }) =>
      matchesFilters(summary.category, minimumMajor, filters),
    );
    const exactMatches = rankMatches(candidates, queryTerms, false);
    if (exactMatches.length > 0) {
      return exactMatches;
    }

    return rankMatches(candidates, relaxQuery(queryTerms), true);
  };
}

interface IndexedDocument {
  summary: CaseSummary;
  terms: ReadonlyMap<string, number>;
  variantWeights: ReadonlyMap<string, number>;
}

function rankMatches(
  documents: readonly IndexedDocument[],
  queryTerms: readonly string[],
  relaxed: boolean,
): CaseSummary[] {
  if (queryTerms.length === 0) {
    return [];
  }

  const matches: {
    summary: CaseSummary;
    matchedTerms: number;
    score: number;
  }[] = [];

  for (const document of documents) {
    let score = 0;
    let matchedTerms = 0;
    let strongestWeight = 0;

    for (const term of queryTerms) {
      let weight = document.terms.get(term) ?? 0;
      if (relaxed) {
        weight = Math.max(weight, document.variantWeights.get(term) ?? 0);
      }

      if (weight > 0) {
        score += weight;
        matchedTerms += 1;
        strongestWeight = Math.max(strongestWeight, weight);
      } else if (!relaxed) {
        break;
      }
    }

    const matchesEveryTerm = matchedTerms === queryTerms.length;
    // Allow one missing word only when two words match and one is prominent.
    const hasStrongPartialMatch =
      relaxed &&
      matchedTerms >= 2 &&
      matchedTerms === queryTerms.length - 1 &&
      strongestWeight >= 2;

    if (matchesEveryTerm || hasStrongPartialMatch) {
      matches.push({ summary: document.summary, matchedTerms, score });
    }
  }

  // Documents arrive in ID order. Stable sorting keeps that order for ties.
  matches.sort((left, right) => {
    const coverage = right.matchedTerms - left.matchedTerms;
    return coverage || right.score - left.score;
  });

  return matches.map(({ summary }) => ({ ...summary }));
}

export function validateFilters({ nodeMajor }: CaseFilters) {
  if (
    nodeMajor !== undefined &&
    (!Number.isSafeInteger(nodeMajor) || nodeMajor < 1)
  ) {
    throw new RangeError("nodeMajor must be a positive safe integer");
  }
}

export function matchesFilters(
  category: string,
  minimumMajor: number,
  filters: CaseFilters,
): boolean {
  if (filters.category !== undefined && filters.category !== category) {
    return false;
  }

  return filters.nodeMajor === undefined || minimumMajor <= filters.nodeMajor;
}

const queryFiller = new Set(
  (
    "a an and are as at by can could did do does for from happens how i in into " +
    "is it my of on or should than that the this to versus vs was were what " +
    "when which why will with would"
  ).split(" "),
);

function tokenize(text: string): string[] {
  const normalized = text.normalize("NFC").toLowerCase();

  // Keep Unicode code points such as U+FFFD together as a single search term.
  return (
    normalized.match(
      /u\+[\da-f]{4,6}(?![\p{L}\p{N}\p{M}])|[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu,
    ) ?? []
  );
}

function relaxQuery(words: readonly string[]): string[] {
  const terms = new Set<string>();

  for (const word of words) {
    if (!queryFiller.has(word)) {
      terms.add(relaxWord(word));
    }
  }

  return [...terms];
}

function relaxWord(word: string): string {
  const spelling = word.replace(/(normal|serial)iz/, "$1is");

  if (!/^[a-z]{4,}$/.test(spelling)) {
    return spelling;
  }
  if (spelling === "cookies") {
    return "cookie";
  }
  if (spelling.length > 4 && spelling.endsWith("ies")) {
    return spelling.slice(0, -3) + "y";
  }
  if (/(?:ch|sh|ss|x|z)es$/.test(spelling)) {
    return spelling.slice(0, -2);
  }
  if (spelling.endsWith("s") && !/(?:ss|us|is)$/.test(spelling)) {
    return spelling.slice(0, -1);
  }

  return spelling;
}

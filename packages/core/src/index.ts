import type { CaseMetadata, Category, Fixture } from "./types.js";

import { corpus } from "./corpus-data.js";
import {
  createSearch,
  matchesFilters,
  prepareSearchDocument,
  summarize,
  validateFilters,
} from "./search-engine.js";
import type { CaseFilters, CaseSummary } from "./search-engine.js";

export type {
  Category,
  Fixture,
  Reference,
  RuntimeCompatibility,
  Verification,
} from "./types.js";

export type { CaseFilters, CaseSummary } from "./search-engine.js";

export interface EdgeCase extends CaseMetadata {
  markdown: string;
}

export type CaseFixture = Omit<Fixture, "format"> &
  (
    | { format: "binary"; content: Uint8Array }
    | { format: Exclude<Fixture["format"], "binary">; content: string }
  );

const casesById = new Map(
  corpus.cases.map((edgeCase) => [edgeCase.metadata.id, edgeCase]),
);

// Defer tokenizing the Markdown for consumers that only list or retrieve cases.
let search: ReturnType<typeof createSearch> | undefined;

/** Returns category records in the order defined by the corpus registry. */
export function listCategories(): Category[] {
  return corpus.categories.map((category) => ({ ...category }));
}

/**
 * Looks up a case by exact ID and returns an independent copy, including its
 * Markdown and stored verification evidence. Returns undefined for an unknown ID.
 */
export function getCase(id: string): EdgeCase | undefined {
  const edgeCase = casesById.get(id);

  if (!edgeCase) {
    return undefined;
  }

  // Cloning protects the shared snapshot's nested records from caller mutations.
  return { ...structuredClone(edgeCase.metadata), markdown: edgeCase.markdown };
}

/**
 * Lists matching case summaries in ascending ID order. The Node filter compares
 * the supplied major with the reproducer's minimum requirement.
 *
 * @throws {RangeError} If the supplied Node major is not a positive safe integer.
 */
export function listCases(filters: CaseFilters = {}): CaseSummary[] {
  validateFilters(filters);

  const cases: CaseSummary[] = [];

  for (const { metadata } of corpus.cases) {
    const matches = matchesFilters(
      metadata.category,
      metadata.compatibility.minimumMajor,
      filters,
    );

    if (matches) {
      cases.push(summarize(metadata));
    }
  }

  return cases;
}

/**
 * Ranks exact word matches across case text and fixture IDs. Falls back to
 * common word variants and a limited partial match when no exact case matches.
 * Ties are ordered by ID. Empty queries or queries without matches return [].
 *
 * @throws {RangeError} If the supplied Node major is not a positive safe integer.
 */
export function searchCases(
  query: string,
  filters: CaseFilters = {},
): CaseSummary[] {
  if (search === undefined) {
    const documents = corpus.cases.map(({ metadata, markdown }) =>
      prepareSearchDocument(metadata, markdown),
    );

    search = createSearch(documents);
  }

  return search(query, filters);
}

/**
 * Returns directly related case summaries in declared order. An unknown case or
 * a case with no declared relationships yields an empty array.
 */
export function getRelatedCases(id: string): CaseSummary[] {
  const relatedIds = casesById.get(id)?.metadata.relatedCases ?? [];
  const relatedCases: CaseSummary[] = [];

  for (const relatedId of relatedIds) {
    const related = casesById.get(relatedId);

    if (related) {
      relatedCases.push(summarize(related.metadata));
    }
  }

  return relatedCases;
}

/**
 * Retrieves a fixture by exact case and fixture IDs. JSON and text retain their
 * original whitespace, and each binary result contains a fresh byte array.
 * Returns undefined when either ID is unknown.
 *
 * @throws {Error} If the built corpus is missing content for a declared fixture.
 */
export function getFixture(
  caseId: string,
  fixtureId: string,
): CaseFixture | undefined {
  const edgeCase = casesById.get(caseId);

  if (!edgeCase) {
    return undefined;
  }

  const fixture = edgeCase.metadata.fixtures.find(({ id }) => id === fixtureId);

  if (!fixture) {
    return undefined;
  }

  const { format, ...descriptor } = fixture;
  const source = edgeCase.fixtureContents[fixtureId];

  if (typeof source !== "string") {
    throw new Error(
      `Missing fixture content for ${caseId}/${fixtureId} in the built corpus`,
    );
  }

  if (format === "binary") {
    const content = Uint8Array.from(atob(source), (byte) => byte.charCodeAt(0));

    return { ...descriptor, format, content };
  }

  return { ...descriptor, format, content: source };
}

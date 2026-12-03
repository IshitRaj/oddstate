import { searchData } from "./search-data.js";
import { createSearch } from "./search-engine.js";
import type { CaseFilters, CaseSummary } from "./search-engine.js";

export type { CaseFilters, CaseSummary } from "./search-engine.js";

// Build the lookup tables on first use. Importing this entry only loads the search data.
let search: ReturnType<typeof createSearch> | undefined;

/**
 * Searches with the same filters, scoring, and ID tie-breaks as the full core
 * entry point using the generated search data. Queries without matches return
 * an empty array.
 *
 * @throws {RangeError} If the supplied Node major is not a positive safe integer.
 */
export function searchCases(
  query: string,
  filters: CaseFilters = {},
): CaseSummary[] {
  if (search === undefined) {
    search = createSearch(searchData);
  }

  return search(query, filters);
}

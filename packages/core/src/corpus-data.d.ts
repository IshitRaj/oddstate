import type { CaseMetadata, Category } from "./types.js";

export interface CaseSnapshot {
  metadata: CaseMetadata;
  markdown: string;
  // Binary fixture entries contain base64. JSON and text entries contain source text.
  fixtureContents: Record<string, string>;
}

export interface CorpusSnapshot {
  categories: Category[];
  // The loader produces global ID order, regardless of category directory order.
  cases: CaseSnapshot[];
}

// The repository build script writes the JavaScript module into dist.
export const corpus: CorpusSnapshot;

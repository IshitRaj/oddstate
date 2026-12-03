export type CategoryId =
  | "data-formats"
  | "databases"
  | "dates-and-times"
  | "filesystem-and-paths"
  | "runtime-and-concurrency"
  | "text-and-encoding"
  | "web-platform";

export type CategoryAccent = "iris" | "glacier" | "bubblegum";

export const repositoryUrl = "https://github.com/IshitRaj/oddstate";
export const releaseVersion = "v0.1.0";
export const releaseUrl =
  "https://github.com/IshitRaj/oddstate/releases/tag/v0.1.0";
export const npmCoreUrl = "https://www.npmjs.com/package/@oddstate/core";
export const npmCliUrl = "https://www.npmjs.com/package/oddstate";
export const agentSkillZipName = "oddstate-skill-v0.1.0.zip";
export const agentSkillZipUrl =
  "https://github.com/IshitRaj/oddstate/releases/download/v0.1.0/oddstate-skill-v0.1.0.zip";

export const preferredCategoryOrder: readonly CategoryId[] = [
  "dates-and-times",
  "text-and-encoding",
  "data-formats",
  "web-platform",
  "databases",
  "filesystem-and-paths",
  "runtime-and-concurrency",
];

export const categoryAccentMap: Record<CategoryId, CategoryAccent> = {
  "dates-and-times": "bubblegum",
  "text-and-encoding": "iris",
  "data-formats": "glacier",
  "web-platform": "iris",
  databases: "glacier",
  "filesystem-and-paths": "bubblegum",
  "runtime-and-concurrency": "iris",
};

export function isCategoryId(value: string): value is CategoryId {
  return value in categoryAccentMap;
}

export function getCategoryAccent(categoryId: string): CategoryAccent {
  if (isCategoryId(categoryId)) {
    return categoryAccentMap[categoryId];
  }

  return "iris";
}

export function casePath(caseId: string): string {
  return `/cases/${caseId}`;
}

export function categoryPath(categoryId: string): string {
  return `/categories/${categoryId}`;
}

export function guidePath(slug: string): string {
  return `/guides/${slug}`;
}

export function repoCaseUrl(categoryId: string, caseId: string): string {
  return `${repositoryUrl}/tree/main/corpus/cases/${categoryId}/${caseId}`;
}

import { listCases, listCategories } from "@oddstate/core";
import {
  casePath,
  categoryPath,
  getCategoryAccent,
  isCategoryId,
  preferredCategoryOrder,
  type CategoryAccent,
} from "@/lib/routes";

export interface ExploreCaseItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  categoryTitle: string;
  caseUrl: string;
}

export interface ExploreCategoryGroup {
  id: string;
  title: string;
  description: string;
  categoryUrl: string;
  accent: CategoryAccent;
  cases: readonly ExploreCaseItem[];
}

export interface ExploreData {
  totalCases: number;
  categories: readonly ExploreCategoryGroup[];
  allCases: readonly ExploreCaseItem[];
}

const rawCategories = listCategories();
const orderedCategories = [
  ...preferredCategoryOrder.map((id) => {
    const category = rawCategories.find((item) => item.id === id);

    if (!category) {
      throw new Error(`Expected category "${id}" in the corpus.`);
    }

    return category;
  }),
  ...rawCategories.filter(
    (category) => !preferredCategoryOrder.some((id) => id === category.id),
  ),
];

const allCases: ExploreCaseItem[] = [];

const categories: ExploreCategoryGroup[] = orderedCategories.map((spec) => {
  const summaries = listCases({ category: spec.id });

  const cases: ExploreCaseItem[] = summaries.map((summary) => {
    const item: ExploreCaseItem = {
      id: summary.id,
      title: summary.title,
      summary: summary.summary,
      category: summary.category,
      categoryTitle: spec.title,
      caseUrl: casePath(summary.id),
    };

    allCases.push(item);

    return item;
  });

  return {
    id: spec.id,
    title: spec.title,
    description: spec.description,
    categoryUrl: categoryPath(spec.id),
    accent: isCategoryId(spec.id) ? getCategoryAccent(spec.id) : "iris",
    cases,
  };
});

// Interleave domains so the initial browse set reflects the breadth of the corpus.
const browseCases = Array.from(
  { length: Math.max(...categories.map((category) => category.cases.length)) },
  (_, index) => categories.flatMap((category) => category.cases[index] ?? []),
).flat();

export const exploreData: ExploreData = {
  totalCases: allCases.length,
  categories,
  allCases: browseCases,
};

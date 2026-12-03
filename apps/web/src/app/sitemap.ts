import type { MetadataRoute } from "next";
import { getAllCaseIds, getOrderedCategories } from "@/lib/corpus";
import { listGuides } from "@/lib/guides";
import { casePath, categoryPath, guidePath } from "@/lib/routes";
import { siteAddress, staticPages } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...Object.keys(staticPages),
    ...getAllCaseIds().map(casePath),
    ...getOrderedCategories().map(({ id }) => categoryPath(id)),
    ...listGuides().map(({ slug }) => guidePath(slug)),
  ];

  return paths.map((path) => ({ url: siteAddress(path) }));
}

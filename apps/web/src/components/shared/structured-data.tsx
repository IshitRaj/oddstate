import { siteAddress } from "@/lib/seo";

export function StructuredData({ data }: { data: Record<string, unknown> }) {
  const content = JSON.stringify({
    "@context": "https://schema.org",
    ...data,
  }).replaceAll("<", "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}

export function BreadcrumbData({
  trail,
}: {
  trail: readonly { name: string; path: string }[];
}) {
  return (
    <StructuredData
      data={{
        "@type": "BreadcrumbList",
        itemListElement: trail.map(({ name, path }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          item: siteAddress(path),
        })),
      }}
    />
  );
}

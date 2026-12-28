import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "@/components/categories/category-page.module.css";
import {
  BackLink,
  SteppedDivider,
} from "@/components/editorial/editorial-primitives";
import { CategoryGlyph } from "@/components/home/domain-glyphs";
import { FaultStepIcon } from "@/components/oddstate-icons";
import { PageShell } from "@/components/shared/page-shell";
import { BreadcrumbData } from "@/components/shared/structured-data";
import { getCategoryOverview, getOrderedCategories } from "@/lib/corpus";
import { casePath, categoryPath } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";

const categoryTitles = {
  "data-formats": "JSON, CSV and binary data edge cases",
  databases: "SQLite edge cases and SQL query examples",
  "dates-and-times": "JavaScript Date and time zone edge cases",
  "filesystem-and-paths": "Node.js file and path edge cases",
  "runtime-and-concurrency":
    "JavaScript arrays, promises and Node.js concurrency",
  "text-and-encoding": "Unicode, UTF-8 and JavaScript string edge cases",
  "web-platform": "Fetch, HTTP and URL edge cases",
};

export function generateStaticParams() {
  return getOrderedCategories().map((category) => ({ id: category.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const category = getCategoryOverview(id);

  if (!category) {
    return { title: "Category not found | Oddstate" };
  }

  return pageMetadata(categoryPath(id), {
    title: categoryTitles[category.id],
    description: `${category.description} Try ${category.caseCount} examples with tests and fixtures.`,
    image: "cases",
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = getCategoryOverview(id);

  if (!category) {
    notFound();
  }

  const otherCategories = getOrderedCategories().filter(
    (item) => item.id !== category.id,
  );
  const stampTone = category.accent === "bubblegum" ? "bubblegum" : "glacier";
  const countText = String(category.caseCount);
  const countLead = countText.slice(0, -1);
  const countTail = countText.slice(-1);

  return (
    <PageShell activeRoute="explore">
      <BreadcrumbData
        trail={[
          { name: "Oddstate", path: "/" },
          { name: "Explore", path: "/explore" },
          { name: category.title, path: categoryPath(id) },
        ]}
      />
      <div className={styles.page}>
        <BackLink href="/explore" label="Explore" />

        <header className={styles.header}>
          <div className={styles.identity}>
            <h1 className={styles.title}>
              <span className={styles.mask}>
                <span className={styles.rise}>
                  {category.title}
                  <span className={styles.titleDot}>.</span>
                </span>
              </span>
            </h1>
            <p className={styles.description}>{category.description}</p>
          </div>

          <span className={styles.glyph}>
            <CategoryGlyph categoryId={category.id} />
          </span>

          <div className={styles.facts} data-reveal-item="">
            <p className={styles.count}>
              <span className={styles.countFigure} aria-hidden="true">
                {countLead ? <span>{countLead}</span> : null}
                <span className={styles.countTail} data-tone={stampTone}>
                  {countTail}
                </span>
              </span>
              <span className={styles.countCaption}>
                <span className={styles.srOnly}>{category.caseCount} </span>
                {category.caseCount === 1 ? "case" : "cases"} ·{" "}
                {category.fixtureCount} fixtures
              </span>
            </p>
            {category.authorities.length > 0 ? (
              <p className={styles.sources}>
                <strong>Primary sources</strong>{" "}
                {category.authorities.join(" · ")}
              </p>
            ) : null}
          </div>
        </header>

        <SteppedDivider />

        <section
          className={styles.cases}
          aria-label={`${category.title} cases`}
        >
          <ul className={styles.caseList}>
            {category.cases.map((item) => (
              <li key={item.id} className={styles.caseItem} data-reveal-item="">
                <Link
                  prefetch={false}
                  href={casePath(item.id)}
                  className={styles.caseLink}
                >
                  <span className={styles.caseTitleLine}>
                    {item.title}
                    <FaultStepIcon className={styles.caseArrow} />
                  </span>
                  <p className={styles.caseSummary}>{item.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <nav
          className={styles.otherDomains}
          aria-label="Other domains"
          data-reveal-item=""
        >
          <h2 className={styles.srOnly}>Other domains</h2>
          <ul className={styles.domainStrip}>
            {otherCategories.map((domain) => (
              <li key={domain.id} data-accent={domain.accent}>
                <Link href={domain.href} className={styles.domainLink}>
                  <CategoryGlyph categoryId={domain.id} />
                  <span>{domain.title}</span>
                  <span className={styles.domainCount}>{domain.caseCount}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </PageShell>
  );
}

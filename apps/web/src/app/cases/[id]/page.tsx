import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseDetailBench } from "@/components/cases/case-detail-bench";
import styles from "@/components/cases/case-page.module.css";
import { SteppedDivider } from "@/components/editorial/editorial-primitives";
import { CategoryGlyph } from "@/components/home/domain-glyphs";
import { ExternalShiftIcon, FaultStepIcon } from "@/components/oddstate-icons";
import { MarkdownBlocks } from "@/components/shared/markdown-blocks";
import { PageShell } from "@/components/shared/page-shell";
import { BreadcrumbData } from "@/components/shared/structured-data";
import { getAllCaseIds, getCasePageData } from "@/lib/corpus";
import { parseCaseMarkdown } from "@/lib/markdown";
import { casePath, isCategoryId } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getAllCaseIds().map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const data = getCasePageData(id);

  if (!data) {
    return { title: "Case not found | Oddstate" };
  }

  return pageMetadata(casePath(id), {
    title: data.edgeCase.title,
    description: data.edgeCase.summary,
    image: "cases",
    article: true,
  });
}

function formatReferenceKind(kind: string): string {
  switch (kind) {
    case "specification": {
      return "Specification";
    }
    case "documentation": {
      return "Documentation";
    }
    case "source-data": {
      return "Source data";
    }
    default: {
      return kind;
    }
  }
}

export default async function CasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = getCasePageData(id);

  if (!data) {
    notFound();
  }

  const { edgeCase } = data;
  const parsed = parseCaseMarkdown(edgeCase.markdown);
  const { evidence, timeZone } = edgeCase.verification;

  return (
    <PageShell activeRoute="explore">
      <BreadcrumbData
        trail={[
          { name: "Oddstate", path: "/" },
          { name: data.categoryTitle, path: data.categoryHref },
          { name: edgeCase.title, path: casePath(id) },
        ]}
      />
      <article className={styles.page}>
        <div className={styles.topBar}>
          <Link href={data.categoryHref} className={styles.backDomain}>
            {isCategoryId(edgeCase.category) ? (
              <CategoryGlyph categoryId={edgeCase.category} />
            ) : null}
            <span>{data.categoryTitle}</span>
          </Link>

          <span className={styles.verifiedStamp}>
            <span>Node {evidence.nodeVersion}</span>
            {timeZone ? <span>· {timeZone}</span> : null}
          </span>
        </div>

        <header className={styles.header}>
          <h1 className={styles.title}>{edgeCase.title}</h1>
          <p className={styles.summary}>{edgeCase.summary}</p>
          {data.primarySources.length > 0 ? (
            <a href="#primary-sources" className={styles.sourceStrip}>
              <span className={styles.sourceStripLabel}>Primary sources</span>
              <span className={styles.sourceBracket} aria-hidden="true">
                [
              </span>
              <span className={styles.sourceStripItems}>
                {data.primarySources.map((source, index) => (
                  <span key={source.label} className={styles.sourceStripItem}>
                    {index > 0 ? (
                      <span className={styles.sourceSep} aria-hidden="true">
                        ·
                      </span>
                    ) : null}
                    <span>{source.label}</span>
                  </span>
                ))}
              </span>
              <span className={styles.sourceBracket} aria-hidden="true">
                ]
              </span>
            </a>
          ) : null}
        </header>

        <SteppedDivider />

        <div className={styles.readingFlow}>
          {parsed.lead.length > 0 ? (
            <section className={styles.section} aria-label="Explanation">
              <MarkdownBlocks blocks={parsed.lead} reveal />
            </section>
          ) : null}

          {parsed.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className={styles.section}
              aria-labelledby={`heading-${section.id}`}
            >
              <h2
                id={`heading-${section.id}`}
                className={styles.sectionHeading}
                data-reveal-item=""
              >
                {section.heading}
              </h2>
              <MarkdownBlocks blocks={section.blocks} reveal />
            </section>
          ))}

          <CaseDetailBench
            caseId={edgeCase.id}
            fixtures={data.fixtures}
            reproducerSource={data.reproducerSource}
            reproducerCommand={data.reproducerCommand}
            githubUrl={data.githubUrl}
            evidence={{
              date: evidence.date,
              nodeVersion: evidence.nodeVersion,
              platform: evidence.platform,
              architecture: evidence.architecture,
              minimumMajor: edgeCase.compatibility.minimumMajor,
              timeZone,
              tzdataVersion: evidence.tzdataVersion,
              notes: edgeCase.compatibility.notes,
            }}
          />

          <section
            id="primary-sources"
            className={styles.section}
            aria-labelledby="primary-sources-heading"
          >
            <h2
              id="primary-sources-heading"
              className={styles.sectionHeading}
              data-reveal-item=""
            >
              Primary sources
            </h2>
            <ul className={styles.refList}>
              {data.references.map((ref) => (
                <li
                  key={ref.url}
                  className={styles.refItem}
                  data-accent={ref.accent}
                  data-reveal-item=""
                >
                  <span className={styles.refMeta}>
                    <span className={styles.refSource}>{ref.sourceLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatReferenceKind(ref.kind)}</span>
                  </span>
                  <a
                    className={styles.refLink}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {ref.title}
                    <ExternalShiftIcon />
                  </a>
                  {ref.sourceHost ? (
                    <span className={styles.refHost}>{ref.sourceHost}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {data.relatedCases.length > 0 ? (
          <section
            className={styles.relatedSection}
            aria-labelledby="related-heading"
            data-reveal-item=""
          >
            <h2 id="related-heading" className={styles.sectionHeading}>
              Related cases
            </h2>
            <ul className={styles.relatedList}>
              {data.relatedCases.map((related) => (
                <li
                  key={related.id}
                  className={styles.relatedItem}
                  data-reveal-item=""
                >
                  <Link href={related.href} className={styles.relatedLink}>
                    <span className={styles.relatedCategory}>
                      {related.categoryTitle}
                    </span>
                    <span className={styles.relatedTitle}>
                      {related.title}
                      <FaultStepIcon />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {data.previousCase || data.nextCase ? (
          <nav
            className={styles.adjacentNav}
            aria-label={`More in ${data.categoryTitle}`}
            data-reveal-item=""
          >
            <div>
              {data.previousCase ? (
                <Link
                  href={data.previousCase.href}
                  className={styles.adjacentLink}
                >
                  <span className={styles.adjacentLabel}>Previous</span>
                  <span className={styles.adjacentTitle}>
                    {data.previousCase.title}
                  </span>
                </Link>
              ) : null}
            </div>
            <div>
              {data.nextCase ? (
                <Link
                  href={data.nextCase.href}
                  className={`${styles.adjacentLink} ${styles.adjacentNext}`}
                >
                  <span className={styles.adjacentLabel}>Next</span>
                  <span className={styles.adjacentTitle}>
                    {data.nextCase.title}
                  </span>
                </Link>
              ) : null}
            </div>
          </nav>
        ) : null}
      </article>
    </PageShell>
  );
}

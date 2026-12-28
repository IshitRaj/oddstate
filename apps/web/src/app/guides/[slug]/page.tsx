import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import {
  BackLink,
  InlineGlyph,
  SteppedDivider,
} from "@/components/editorial/editorial-primitives";
import sys from "@/components/editorial/editorial-system.module.css";
import styles from "@/components/guides/guides.module.css";
import { FaultStepIcon } from "@/components/oddstate-icons";
import { MarkdownBlocks } from "@/components/shared/markdown-blocks";
import { PageShell } from "@/components/shared/page-shell";
import {
  ArticleData,
  BreadcrumbData,
} from "@/components/shared/structured-data";
import { getGuide, listGuides, resolveGuideCaseHref } from "@/lib/guides";
import type { InlineSegment } from "@/lib/guides";
import { guidePath } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return listGuides().map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);

  if (!guide) {
    return { title: "Guide not found | Oddstate" };
  }

  return pageMetadata(guidePath(slug), {
    title: guide.title,
    description: guide.summary,
    image: "guides",
    article: true,
  });
}

function renderSegments(segments: readonly InlineSegment[]) {
  return segments.map((segment, index) => {
    const key = `${segment.type}-${index}`;

    switch (segment.type) {
      case "text": {
        return <Fragment key={key}>{segment.value}</Fragment>;
      }
      case "code": {
        return <code key={key}>{segment.value}</code>;
      }
      case "highlight": {
        return (
          <span
            key={key}
            className={sys.proseHighlight}
            data-tone={segment.tone ?? "glacier"}
          >
            {segment.value}
          </span>
        );
      }
      case "caseLink": {
        return (
          <Link key={key} href={resolveGuideCaseHref(segment.caseId)}>
            {segment.label}
          </Link>
        );
      }
      case "glyph": {
        return <InlineGlyph key={key} kind={segment.kind} />;
      }
    }
  });
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);

  if (!guide) {
    notFound();
  }

  const allGuides = listGuides();
  const currentIndex = allGuides.findIndex((item) => item.slug === guide.slug);
  const nextGuide = allGuides[(currentIndex + 1) % allGuides.length];

  return (
    <PageShell activeRoute="guides">
      <ArticleData
        path={guidePath(slug)}
        title={guide.title}
        summary={guide.summary}
      />
      <BreadcrumbData
        trail={[
          { name: "Oddstate", path: "/" },
          { name: "Guides", path: "/guides" },
          { name: guide.title, path: guidePath(slug) },
        ]}
      />
      <article className={sys.pageNarrow}>
        <BackLink href="/guides" label="Guides" />

        <header className={styles.articleHeader} data-accent={guide.accent}>
          <div className={styles.articleMetaRow}>
            <span className={styles.articleSquares} aria-hidden="true">
              {Array.from({ length: guide.readingMinutes }, (_, index) => (
                <span
                  key={index}
                  className={styles.articleSquare}
                  style={{ ["--sq-index" as string]: index }}
                />
              ))}
            </span>
            <span className={styles.articleMetaLine}>
              {guide.readingMinutes} min read
            </span>
          </div>
          <h1 className={styles.articleTitle}>{guide.title}</h1>
          <p className={styles.articleLead}>{guide.summary}</p>
        </header>

        <SteppedDivider />

        <div className={sys.articleFlow}>
          {guide.markdownSections
            ? guide.markdownSections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className={sys.editorialSection}
                >
                  <h2 className={sys.sectionTitle} data-reveal-item="">
                    {section.heading}
                  </h2>
                  <MarkdownBlocks blocks={section.blocks} reveal />
                </section>
              ))
            : guide.sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className={sys.editorialSection}
                >
                  <h2 className={sys.sectionTitle} data-reveal-item="">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((segments, index) => (
                    <p
                      key={`${section.id}-p-${index}`}
                      className={sys.prose}
                      data-reveal-item=""
                    >
                      {renderSegments(segments)}
                    </p>
                  ))}
                </section>
              ))}
        </div>

        {nextGuide && nextGuide.slug !== guide.slug ? (
          <nav
            className={styles.nextGuideBar}
            aria-label="Next guide"
            data-reveal-item=""
          >
            <div>
              <span className={styles.nextGuideLabel}>Next guide</span>
              <Link
                href={guidePath(nextGuide.slug)}
                className={styles.nextGuideLink}
              >
                <span>{nextGuide.title}</span>
                <FaultStepIcon />
              </Link>
            </div>
          </nav>
        ) : null}
      </article>
    </PageShell>
  );
}

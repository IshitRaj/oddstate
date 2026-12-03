import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/about/about-page.module.css";
import sys from "@/components/editorial/editorial-system.module.css";
import { ExternalShiftIcon, FaultStepIcon } from "@/components/oddstate-icons";
import { PageShell } from "@/components/shared/page-shell";
import { getCorpusVerificationSummary } from "@/lib/corpus";
import { releaseUrl, releaseVersion, repositoryUrl } from "@/lib/routes";

export const metadata: Metadata = {
  title: "About | Oddstate",
  description:
    "Oddstate is an open-source reference of software edge cases, original specifications and reusable test fixtures.",
};

export default function AboutPage() {
  const summary = getCorpusVerificationSummary();

  return (
    <PageShell activeRoute="none">
      <article className={styles.page}>
        <header className={styles.header}>
          <h1 className={styles.title}>
            <span className={styles.mask}>
              <span className={styles.rise}>
                About Oddstate<span className={styles.dot}>.</span>
              </span>
            </span>
          </h1>
          <p className={styles.intro}>
            An open-source reference of software edge cases, original
            specifications and reusable test fixtures.
          </p>
          <div className={styles.headerRule} aria-hidden="true" />
        </header>

        <section className={styles.section} aria-label="Why Oddstate exists">
          <p className={styles.lead} data-reveal-item="">
            Most surprising bugs are not broken runtimes. They come from real
            rules in dates, text encoding, parsers, databases and web APIs that
            behave differently from everyday intuition.
          </p>
          <p className={styles.prose} data-reveal-item="">
            Each case starts with the smallest input that reproduces the
            behaviour, cites the original specification and includes a runnable
            test alongside exact fixture files you can reuse in your own suite.
          </p>
          <p className={styles.summaryLine} data-reveal-item="">
            <span className={styles.swatch} aria-hidden="true" />
            <span>
              {summary.totalCases} verified cases · {summary.domainCount}{" "}
              domains · {summary.totalFixtures} fixture files
            </span>
          </p>
        </section>

        <section
          className={styles.section}
          aria-labelledby="how-built-heading"
          data-reveal-item=""
        >
          <h2 id="how-built-heading" className={styles.sectionTitle}>
            How it is built
          </h2>
          <p className={styles.prose}>
            One folder (<code>corpus/cases/</code>) powers this website, the{" "}
            <Link href="/tools/core">core library</Link>, the{" "}
            <Link href="/tools/cli">offline CLI</Link> and the{" "}
            <Link href="/tools/agent-skill">agent skill</Link>. Nothing is
            maintained in two places.
          </p>
          <p className={styles.prose}>
            The site is statically exported with no database, accounts,
            analytics or remote code execution. Search and interactive demos run
            locally in your browser.
          </p>
          <p className={styles.note}>
            Oddstate <code>{releaseVersion}</code> is publicly released on npm
            and GitHub. Source code and tests use the MIT licence, guides and
            case notes use CC BY 4.0, and reusable fixtures use CC0 1.0.
          </p>
        </section>

        <div className={styles.actions} data-reveal-item="">
          <Link href="/explore" className={sys.inlineAction}>
            <span>Explore cases</span>
            <FaultStepIcon />
          </Link>
          <Link href="/contribute" className={sys.inlineAction}>
            <span>Contribute a case</span>
            <FaultStepIcon />
          </Link>
          <a
            className={sys.inlineAction}
            href={releaseUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{releaseVersion} release</span>
            <ExternalShiftIcon />
          </a>
          <a
            className={sys.inlineAction}
            href={repositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>GitHub</span>
            <ExternalShiftIcon />
          </a>
        </div>
      </article>
    </PageShell>
  );
}

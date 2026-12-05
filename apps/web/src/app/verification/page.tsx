import motion from "@/components/editorial/page-motion.module.css";
import { CodeBlock } from "@/components/shared/code-block";
import { PageShell } from "@/components/shared/page-shell";
import styles from "@/components/verification/verification-page.module.css";
import { getCorpusVerificationSummary } from "@/lib/corpus";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/verification");

export default function VerificationPage() {
  const summary = getCorpusVerificationSummary();
  const platforms = summary.platforms.map((platform) =>
    platform.replace(/^darwin\b/, "macOS").replace(/\barm64\b/, "ARM64"),
  );

  return (
    <PageShell activeRoute="none">
      <article className={styles.page}>
        <header className={styles.header}>
          <h1 className={motion.title}>
            <span>Verification</span>
          </h1>
          <p className={motion.intro}>
            Runnable tests. Recorded results. Reproducible examples.
          </p>
        </header>

        <section className={styles.record} aria-labelledby="record-heading">
          <h2
            id="record-heading"
            className={styles.recordText}
            data-reveal-item=""
          >
            <span>
              Tested with <mark>Node {summary.nodeVersions.join(", ")}</mark>
            </span>
            <span>
              on <mark>{platforms.join(", ")}.</mark>
            </span>
          </h2>
          <p
            className={`${styles.caseCount} ${motion.text}`}
            data-reveal-item=""
          >
            <strong>{summary.totalCases} cases</strong>{" "}
            <span>with recorded evidence</span>
          </p>
          <dl
            className={`${styles.metadata} ${motion.list}`}
            data-reveal-item=""
          >
            <div>
              <dt>Latest record</dt>
              <dd>
                <time dateTime={summary.latestDate}>{summary.latestDate}</time>
              </dd>
            </div>
            <div>
              <dt>tzdata</dt>
              <dd>{summary.tzdataVersions.join(", ") || "Recorded per run"}</dd>
            </div>
          </dl>
          <p className={`${styles.scope} ${motion.text}`} data-reveal-item="">
            Recorded environments, not a guarantee for every machine.
          </p>
        </section>

        <section className={styles.checks} aria-labelledby="build-heading">
          <h2 id="build-heading" className={motion.heading} data-reveal-item="">
            <span>Before each build</span>
          </h2>
          <p
            className={`${styles.checkCopy} ${motion.text}`}
            data-reveal-item=""
          >
            We validate each case’s metadata, input files and evidence, then run
            its test to confirm the behaviour it describes.
          </p>
          <p
            className={`${styles.checkCopy} ${motion.text}`}
            data-reveal-item=""
          >
            <strong>Every test must pass.</strong> Failing, empty, skipped and
            TODO tests stop the build.
          </p>
          <p className={`${styles.refresh} ${motion.text}`} data-reveal-item="">
            Change a test, its inputs or runtime conditions, and its evidence
            must be recorded again.
          </p>
        </section>

        <section
          className={styles.local}
          aria-labelledby="run-locally"
          id="recorded-vs-local"
        >
          <h2 id="run-locally" className={motion.heading} data-reveal-item="">
            <span>Check on your machine</span>
          </h2>
          <p className={motion.text} data-reveal-item="">
            From a repository checkout with dependencies installed and Node{" "}
            {summary.minimumNodeMajor}+:
          </p>
          <div className={motion.code} data-reveal-item="">
            <CodeBlock code="pnpm corpus:verify" prompt="$" tone="light" />
          </div>
          <p className={`${styles.note} ${motion.text}`} data-reveal-item="">
            Runs every case. Leaves saved evidence unchanged.
          </p>
        </section>
        <p
          className={`${styles.processNote} ${motion.text}`}
          data-reveal-item=""
        >
          Tests run in separate Node processes, not a security sandbox. Review
          contributor code before running it.
        </p>
      </article>
    </PageShell>
  );
}

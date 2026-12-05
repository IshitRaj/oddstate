import styles from "@/components/about/about-page.module.css";
import motion from "@/components/editorial/page-motion.module.css";
import { ExternalShiftIcon } from "@/components/oddstate-icons";
import { PageShell } from "@/components/shared/page-shell";
import { repositoryUrl } from "@/lib/routes";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/about");

export default function AboutPage() {
  return (
    <PageShell activeRoute="none">
      <article className={styles.page}>
        <header className={styles.header}>
          <h1 className={motion.title}>
            <span>About Oddstate</span>
          </h1>
          <p className={`${styles.intro} ${motion.intro}`}>
            An open source reference for{" "}
            <span>unexpected software behaviour</span>, with runnable tests and
            reusable fixtures.
          </p>
        </header>

        <div className={styles.story}>
          <p className={motion.text} data-reveal-item="">
            Dates, encodings, parsers and APIs can behave differently from what
            you expect. Oddstate collects small examples of those differences
            and explains the rules behind them.
          </p>
          <p className={motion.text} data-reveal-item="">
            Each case includes an explanation, original sources, a test and
            exact input files. You can reproduce the result and use the fixtures
            in your own regression suite.
          </p>
          <section
            aria-labelledby="how-built-heading"
            className={styles.source}
          >
            <h2
              id="how-built-heading"
              className={motion.heading}
              data-reveal-item=""
            >
              <span>One source to maintain.</span>
            </h2>
            <p className={motion.text} data-reveal-item="">
              The corpus powers the website, core library, CLI and agent skill.
              The website is static; the library and CLI include an offline
              snapshot. No accounts, analytics or remote code execution.
            </p>
          </section>
          <a
            href={repositoryUrl}
            className={motion.action}
            data-reveal-item=""
            target="_blank"
            rel="noopener noreferrer"
          >
            Source on GitHub <ExternalShiftIcon />
          </a>
        </div>

        <section className={styles.licences} aria-labelledby="reuse-heading">
          <h2 id="reuse-heading" className={motion.heading} data-reveal-item="">
            <span>Licences</span>
          </h2>
          <dl className={motion.list} data-reveal-item="">
            <div>
              <dt>Code &amp; tests</dt>
              <dd>MIT</dd>
            </div>
            <div>
              <dt>Case notes &amp; guides</dt>
              <dd>CC BY 4.0</dd>
            </div>
            <div>
              <dt>Fixtures</dt>
              <dd>CC0 1.0</dd>
            </div>
          </dl>
          <a
            href={`${repositoryUrl}/blob/main/NOTICE.md`}
            className={motion.action}
            data-reveal-item=""
            target="_blank"
            rel="noopener noreferrer"
          >
            Licence details <ExternalShiftIcon />
          </a>
        </section>
      </article>
    </PageShell>
  );
}

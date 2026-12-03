import type { Metadata } from "next";
import Link from "next/link";
import { CaseBlueprint } from "@/components/contribute/case-blueprint";
import styles from "@/components/contribute/contribute-page.module.css";
import sys from "@/components/editorial/editorial-system.module.css";
import { ExternalShiftIcon, FaultStepIcon } from "@/components/oddstate-icons";
import { CodeBlock } from "@/components/shared/code-block";
import { PageShell } from "@/components/shared/page-shell";
import { getOrderedCategories } from "@/lib/corpus";
import { repositoryUrl } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Contribute | Oddstate",
  description:
    "Share a software edge case with a small input file, short notes and a runnable test.",
};

export default function ContributePage() {
  const categories = getOrderedCategories();

  return (
    <PageShell activeRoute="none">
      <div className={styles.page}>
        <header className={styles.header}>
          <h1 className={styles.title}>
            <span className={styles.lineMask}>
              <span className={styles.lineRise}>
                Add an <span className={styles.accentWord}>edge case</span>
                <span className={styles.dot}>.</span>
              </span>
            </span>
          </h1>
          <p className={styles.intro}>
            Found a strange bug or surprise in real code? Turn it into a small
            example with a test so others can see it too.
          </p>
        </header>

        <CaseBlueprint />

        <section className={styles.flow} aria-labelledby="how-to-share-heading">
          <h2
            id="how-to-share-heading"
            className={styles.flowTitle}
            data-reveal-item=""
          >
            How to share yours
          </h2>

          <ul className={styles.beats}>
            <li className={styles.beat} data-tone="glacier" data-reveal-item="">
              <h3 className={styles.beatHeading}>
                <span className={styles.beatBar} aria-hidden="true" />
                <span>Clone and copy the template</span>
              </h3>
              <p className={styles.beatText}>
                Clone the repository on Node 24+, install dependencies, then
                copy <code>corpus/templates/example-case</code> into one of the
                topic folders below and give it a short name, like{" "}
                <code>date-only-utc</code>.
              </p>
              <div className={styles.codeWrap}>
                <CodeBlock
                  code={`git clone ${repositoryUrl}.git
cd oddstate
npm install --global pnpm@12.23.0
pnpm install --frozen-lockfile`}
                  label="shell"
                  accent="glacier"
                />
              </div>
            </li>

            <li className={styles.beat} data-tone="iris" data-reveal-item="">
              <h3 className={styles.beatHeading}>
                <span className={styles.beatBar} aria-hidden="true" />
                <span>Run the test</span>
              </h3>
              <p className={styles.beatText}>
                Run the command below to test your case. Copy the printed{" "}
                <code>verification</code> block into <code>case.json</code>,
                then run <code>pnpm check</code>.
              </p>
              <div className={styles.codeWrap}>
                <CodeBlock
                  code={`node scripts/corpus/check-corpus.mts --verify --case <your-case> --json
pnpm check`}
                  label="shell"
                  accent="iris"
                  tone="dark"
                />
              </div>
            </li>

            <li
              className={styles.beat}
              data-tone="bubblegum"
              data-reveal-item=""
            >
              <h3 className={styles.beatHeading}>
                <span className={styles.beatBar} aria-hidden="true" />
                <span>Open a pull request</span>
              </h3>
              <p className={styles.beatText}>
                Keep the example short, include the official docs link and check
                the{" "}
                <Link href="/guides/content-standard">content standard</Link>{" "}
                before opening your PR.
              </p>
            </li>
          </ul>
        </section>

        <nav
          className={styles.topics}
          aria-label="Topic folders"
          data-reveal-item=""
        >
          <p className={styles.topicsLabel}>
            Pick one of {categories.length} topic folders
          </p>
          <ul className={styles.topicList}>
            {categories.map((category) => (
              <li key={category.id}>
                <Link href={category.href} className={styles.topicLink}>
                  {category.id}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions} data-reveal-item="">
          <a
            className={sys.inlineAction}
            href={`${repositoryUrl}/blob/main/corpus/README.md#contribute-a-case`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Full guide on GitHub</span>
            <ExternalShiftIcon />
          </a>
          <Link href="/verification" className={sys.inlineAction}>
            <span>How verification works</span>
            <FaultStepIcon />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}

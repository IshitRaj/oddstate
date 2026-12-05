import { CaseBlueprint } from "@/components/contribute/case-blueprint";
import styles from "@/components/contribute/contribute-page.module.css";
import motion from "@/components/editorial/page-motion.module.css";
import { ExternalShiftIcon } from "@/components/oddstate-icons";
import { CopyButton } from "@/components/shared/copy-button";
import { PageShell } from "@/components/shared/page-shell";
import { repositoryUrl } from "@/lib/routes";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/contribute");

export default function ContributePage() {
  return (
    <PageShell activeRoute="none">
      <article className={styles.page}>
        <header className={styles.header}>
          <h1 className={motion.title}>
            <span>Contribute</span>
          </h1>
          <p className={motion.intro}>
            New examples, clearer explanations and useful fixes are welcome.
          </p>
        </header>

        <div className={styles.flow} id="how-to-share-heading">
          <section
            className={`${styles.stage} ${styles.setup}`}
            aria-labelledby="prepare-case"
          >
            <h2
              id="prepare-case"
              className={motion.heading}
              data-reveal-item=""
            >
              <span>Set up</span>
            </h2>
            <p className={`${styles.lead} ${motion.text}`} data-reveal-item="">
              Start with a local copy.
            </p>
            <p className={motion.text} data-reveal-item="">
              Fork and clone the repository. Use Node 24+ and an up-to-date{" "}
              <code>main</code>. From the repository root:
            </p>
            <ContributionCommand
              code={`npm install --global pnpm@12.23.0
pnpm install --frozen-lockfile
git switch -c my-contribution`}
              label="setup commands"
            />
          </section>

          <section
            className={`${styles.stage} ${styles.write}`}
            aria-labelledby="write-case"
          >
            <h2 id="write-case" className={motion.heading} data-reveal-item="">
              <span>Write</span>
            </h2>
            <p className={`${styles.lead} ${motion.text}`} data-reveal-item="">
              One focused change is enough.
            </p>
            <section className={styles.task} aria-labelledby="new-case-heading">
              <h3
                id="new-case-heading"
                className={motion.heading}
                data-reveal-item=""
              >
                <span>Add a new case</span>
              </h3>
              <p className={motion.text} data-reveal-item="">
                Check for an existing example, then copy the template into a
                category folder. Choose a unique lowercase kebab-case ID and
                cite an original source.
              </p>
              <a
                href={`${repositoryUrl}/tree/main/corpus/templates/example-case`}
                className={`${styles.templateLink} ${motion.action}`}
                data-reveal-item=""
                target="_blank"
                rel="noopener noreferrer"
              >
                Use the case template <ExternalShiftIcon />
              </a>
              <CaseBlueprint />
            </section>
            <section
              className={styles.task}
              aria-labelledby="improve-case-heading"
            >
              <h3
                id="improve-case-heading"
                className={motion.heading}
                data-reveal-item=""
              >
                <span>Improve what exists</span>
              </h3>
              <p className={motion.text} data-reveal-item="">
                Clarify an explanation, add a source or fix a tool. Edit only
                what the change needs; preserve existing case IDs and fixture
                bytes.
              </p>
            </section>
          </section>

          <section
            className={`${styles.stage} ${styles.verify}`}
            aria-labelledby="prove-case"
          >
            <h2 id="prove-case" className={motion.heading} data-reveal-item="">
              <span>Verify</span>
            </h2>
            <p className={`${styles.lead} ${motion.text}`} data-reveal-item="">
              Check the change before you share it.
            </p>
            <section className={styles.task} aria-labelledby="evidence-heading">
              <h3
                id="evidence-heading"
                className={motion.heading}
                data-reveal-item=""
              >
                <span>New or changed scenario</span>
              </h3>
              <p className={motion.text} data-reveal-item="">
                Replace <code>your-case-id</code> with your case ID and run the
                command. Copy the returned <code>verification</code> object into{" "}
                <code>case.json</code>.
              </p>
              <ContributionCommand
                code="node scripts/corpus/check-corpus.mts --verify --case your-case-id --json"
                label="evidence command"
              />
            </section>
            <section className={styles.task} aria-labelledby="checks-heading">
              <h3
                id="checks-heading"
                className={motion.heading}
                data-reveal-item=""
              >
                <span>Code or corpus changes</span>
              </h3>
              <ContributionCommand
                code="pnpm check"
                label="workspace check command"
              />
              <p
                className={`${styles.note} ${motion.text}`}
                data-reveal-item=""
              >
                For prose-only edits, check formatting and links. Existing
                evidence can stay.
              </p>
            </section>
            <footer className={styles.share}>
              <h3 className={motion.heading} data-reveal-item="">
                <span>Open a pull request</span>
              </h3>
              <p className={motion.text} data-reveal-item="">
                Review the diff, then explain what changed, why and how you
                tested it.
              </p>
              <a
                href={`${repositoryUrl}/blob/main/CONTRIBUTING.md`}
                className={motion.action}
                data-reveal-item=""
                target="_blank"
                rel="noopener noreferrer"
              >
                Full contribution guide <ExternalShiftIcon />
              </a>
            </footer>
          </section>
        </div>
      </article>
    </PageShell>
  );
}

function ContributionCommand({ code, label }: { code: string; label: string }) {
  return (
    <div className={`${styles.command} ${motion.code}`} data-reveal-item="">
      <pre>
        <code>{code}</code>
      </pre>
      <CopyButton value={code} ariaLabel={`Copy ${label}`} />
    </div>
  );
}

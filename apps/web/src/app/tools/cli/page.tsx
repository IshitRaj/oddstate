import type { Metadata } from "next";
import Link from "next/link";
import { getCase } from "@oddstate/core";
import {
  BackLink,
  ProgressiveDisclosure,
  SteppedDivider,
} from "@/components/editorial/editorial-primitives";
import sys from "@/components/editorial/editorial-system.module.css";
import { ExternalShiftIcon, FaultStepIcon } from "@/components/oddstate-icons";
import { CodeBlock } from "@/components/shared/code-block";
import { PageShell } from "@/components/shared/page-shell";
import { CliCommandBuilder } from "@/components/tools/cli-command-builder";
import type { CliSampleCaseOption } from "@/components/tools/cli-command-builder";
import styles from "@/components/tools/tools.module.css";
import { getOrderedCategories } from "@/lib/corpus";
import { npmCliUrl } from "@/lib/routes";

export const metadata: Metadata = {
  title: "CLI | Oddstate",
  description:
    "Install the oddstate CLI from npm to search edge cases offline, check test runs and save exact fixture files.",
};

const sampleCaseIds = [
  "utf8-split-sequence",
  "lord-howe-dst-gap",
  "date-only-utc",
  "emoji-grapheme-length",
  "json-integer-precision",
  "sqlite-not-in-null",
] as const;

export default function CliToolPage() {
  const categories = getOrderedCategories().map(({ id, title }) => ({
    id,
    title,
  }));

  const sampleCases: CliSampleCaseOption[] = sampleCaseIds.flatMap((id) => {
    const record = getCase(id);
    const inputFixture =
      record?.fixtures.find((f) => f.role === "input") ?? record?.fixtures[0];

    if (!record || !inputFixture) {
      return [];
    }

    return [
      {
        id: record.id,
        fixtureId: inputFixture.id,
        fixtureFile: inputFixture.file,
      },
    ];
  });

  return (
    <PageShell activeRoute="tools">
      <div className={sys.pageNarrow}>
        <BackLink href="/tools" label="Tools" />

        <header data-reveal-item="">
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <svg
              width="38"
              height="38"
              viewBox="0 0 36 36"
              fill="none"
              aria-hidden="true"
              style={{ flexShrink: 0 }}
            >
              <rect
                x="8.5"
                y="9"
                width="19"
                height="18"
                rx="2"
                fill="#FF9FD2"
              />
              <path
                d="M10 6.5H5.5v23H10M26 6.5h4.5v23H26"
                stroke="#1C1C1C"
                strokeWidth="1.6"
              />
              <path
                d="m13 14.5 4 3.5-4 3.5M19.5 21.5h4.5"
                stroke="#1C1C1C"
                strokeWidth="1.6"
              />
            </svg>
            <h1 className={sys.displayTitle}>
              Oddstate CLI<span className={sys.irisPeriod}>.</span>
            </h1>
          </div>
          <p className={sys.lead}>
            Search edge cases offline, check recorded test runs and save exact
            fixture files straight from your terminal.
          </p>
        </header>

        <SteppedDivider />

        <div className={sys.articleFlow}>
          <section className={sys.editorialSection}>
            <h2 className={sys.sectionTitle} data-reveal-item="">
              Install and try it
            </h2>
            <p className={sys.prose} data-reveal-item="">
              Install <code>oddstate</code> globally on Node 24 or newer, or try
              it straight away with <code>npx</code>. Once installed, it works
              offline.
            </p>
            <CodeBlock
              code={'npm install -g oddstate\nnpx oddstate search "unicode"'}
              label="shell"
              accent="bubblegum"
              reveal
            />
            <p className={sys.quietNote} data-reveal-item="">
              For a project-local install, run{" "}
              <code>npm install --save-dev oddstate</code> and invoke it with{" "}
              <code>npm exec -- oddstate</code>.{" "}
              <a href={npmCliUrl} target="_blank" rel="noopener noreferrer">
                View oddstate on npm <ExternalShiftIcon />
              </a>
            </p>
          </section>

          <section className={sys.editorialSection}>
            <h2 className={sys.sectionTitle} data-reveal-item="">
              Try a command
            </h2>
            <p className={sys.prose} data-reveal-item="">
              Pick a command below. Add <code>--json</code> for JSON output, or{" "}
              <code>-o</code> with <code>fixture</code> to save the exact bytes
              to a file.
            </p>
            <CliCommandBuilder
              categories={categories}
              sampleCases={sampleCases}
            />
          </section>

          <section className={sys.editorialSection}>
            <h2 className={sys.sectionTitle} data-reveal-item="">
              Commands
            </h2>
            <ul className={sys.itemGrid}>
              <li className={sys.itemEntry} data-reveal-item="">
                <span className={sys.itemKey}>categories</span>
                <p className={sys.itemDesc}>
                  List all 7 categories with their IDs and descriptions.
                </p>
              </li>
              <li className={sys.itemEntry} data-reveal-item="">
                <span className={sys.itemKey}>list</span>
                <p className={sys.itemDesc}>
                  List case summaries by ID. Filter with <code>--category</code>{" "}
                  or <code>--node-major</code>.
                </p>
              </li>
              <li className={sys.itemEntry} data-reveal-item="">
                <span className={sys.itemKey}>search &lt;query...&gt;</span>
                <p className={sys.itemDesc}>
                  Search by API, error or symptom. Accepts{" "}
                  <code>--category</code> and <code>--node-major</code>.
                </p>
              </li>
              <li className={sys.itemEntry} data-reveal-item="">
                <span className={sys.itemKey}>show &lt;case-id&gt;</span>
                <p className={sys.itemDesc}>
                  Print the explanation, fixture list and test command.
                </p>
              </li>
              <li className={sys.itemEntry} data-reveal-item="">
                <span className={sys.itemKey}>related &lt;case-id&gt;</span>
                <p className={sys.itemDesc}>
                  List cases linked directly to this one.
                </p>
              </li>
              <li className={sys.itemEntry} data-reveal-item="">
                <span className={sys.itemKey}>evidence &lt;case-id&gt;</span>
                <p className={sys.itemDesc}>
                  Show the recorded Node version, platform and time zone.
                </p>
              </li>
              <li className={sys.itemEntry} data-reveal-item="">
                <span className={sys.itemKey}>
                  fixture &lt;case&gt; &lt;id&gt;
                </span>
                <p className={sys.itemDesc}>
                  Write exact fixture bytes to stdout, or save a new file with{" "}
                  <code>-o</code> / <code>--output</code>.
                </p>
              </li>
            </ul>
          </section>

          <section className={sys.editorialSection}>
            <ProgressiveDisclosure
              title="JSON output shapes"
              meta="--json"
              reveal
            >
              <ul className={sys.itemGrid}>
                <li className={sys.itemEntry}>
                  <span className={sys.itemKey}>list · search · related</span>
                  <p className={sys.itemDesc}>
                    Array of{" "}
                    <code>&#123; id, title, summary, category &#125;</code>
                  </p>
                </li>
                <li className={sys.itemEntry}>
                  <span className={sys.itemKey}>categories</span>
                  <p className={sys.itemDesc}>
                    Array of <code>&#123; id, title, description &#125;</code>
                  </p>
                </li>
                <li className={sys.itemEntry}>
                  <span className={sys.itemKey}>show</span>
                  <p className={sys.itemDesc}>
                    Full case record plus{" "}
                    <code>reproduction: &#123; testPath, command &#125;</code>
                  </p>
                </li>
                <li className={sys.itemEntry}>
                  <span className={sys.itemKey}>evidence</span>
                  <p className={sys.itemDesc}>
                    <code>&#123; id, compatibility, verification &#125;</code>
                  </p>
                </li>
                <li className={sys.itemEntry}>
                  <span className={sys.itemKey}>fixture</span>
                  <p className={sys.itemDesc}>
                    Fixture payload (<code>utf8</code> or <code>base64</code>),
                    or export receipt with <code>path</code> and{" "}
                    <code>byteLength</code> when used with <code>--output</code>
                    .
                  </p>
                </li>
              </ul>
            </ProgressiveDisclosure>

            <ProgressiveDisclosure
              title="File safety & exit codes"
              meta="0 · 1 · 2 · 3"
              reveal
            >
              <p className={sys.prose}>
                Without <code>--json</code> or <code>--output</code>,{" "}
                <code>fixture</code> writes raw bytes to stdout without adding a
                newline. File exports need an existing parent folder and refuse
                to overwrite an existing file or symlink.
              </p>
              <ul className={sys.miniStrip}>
                <li className={sys.miniStripItem} data-accent="glacier">
                  <span className={sys.miniStripKey}>0</span>
                  <span className={sys.miniStripVal}>
                    Success, including help and empty results.
                  </span>
                </li>
                <li className={sys.miniStripItem} data-accent="bubblegum">
                  <span className={sys.miniStripKey}>1</span>
                  <span className={sys.miniStripVal}>
                    File write or package load failure.
                  </span>
                </li>
                <li className={sys.miniStripItem} data-accent="iris">
                  <span className={sys.miniStripKey}>2</span>
                  <span className={sys.miniStripVal}>
                    Invalid command, argument or flag.
                  </span>
                </li>
                <li className={sys.miniStripItem}>
                  <span className={sys.miniStripKey}>3</span>
                  <span className={sys.miniStripVal}>
                    Unknown case ID or fixture ID.
                  </span>
                </li>
              </ul>
            </ProgressiveDisclosure>
          </section>
        </div>

        <nav
          className={styles.nextToolRow}
          aria-label="Next tool"
          data-reveal-item=""
        >
          <Link href="/tools/fixtures" className={sys.inlineAction}>
            <span>Fixtures</span>
            <FaultStepIcon />
          </Link>
          <Link href="/tools/core" className={sys.inlineAction}>
            <span>Next: Core library</span>
            <FaultStepIcon />
          </Link>
        </nav>
      </div>
    </PageShell>
  );
}

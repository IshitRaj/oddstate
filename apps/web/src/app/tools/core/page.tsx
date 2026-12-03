import type { Metadata } from "next";
import Link from "next/link";
import {
  BackLink,
  ProgressiveDisclosure,
  SteppedDivider,
} from "@/components/editorial/editorial-primitives";
import sys from "@/components/editorial/editorial-system.module.css";
import { ExternalShiftIcon, FaultStepIcon } from "@/components/oddstate-icons";
import { CodeBlock } from "@/components/shared/code-block";
import { PageShell } from "@/components/shared/page-shell";
import styles from "@/components/tools/tools.module.css";
import { npmCoreUrl } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Core library | Oddstate",
  description:
    "Install @oddstate/core from npm to import edge cases, search results and exact fixture bytes in JavaScript or TypeScript.",
};

export default function CoreToolPage() {
  return (
    <PageShell activeRoute="tools">
      <div className={sys.pageNarrow}>
        <BackLink href="/tools" label="Tools" />

        <header data-reveal-item="">
          <h1 className={sys.displayMono}>
            @oddstate/<span className={sys.irisUnderline}>core</span>
          </h1>
          <p className={sys.lead}>
            Import cases, search results and exact fixture bytes in JavaScript
            or TypeScript. Lookups run synchronously from a bundled snapshot and
            work offline.
          </p>
        </header>

        <SteppedDivider />

        <div className={sys.articleFlow}>
          <section className={sys.editorialSection}>
            <h2 className={sys.sectionTitle} data-reveal-item="">
              Install
            </h2>
            <p className={sys.prose} data-reveal-item="">
              Install <code>@oddstate/core</code> in any Node 24+ ES module
              project. It ships TypeScript types and has zero runtime
              dependencies.
            </p>
            <CodeBlock
              code="npm install @oddstate/core"
              label="shell"
              accent="iris"
              reveal
            />
            <p className={sys.quietNote} data-tone="iris" data-reveal-item="">
              <a href={npmCoreUrl} target="_blank" rel="noopener noreferrer">
                View @oddstate/core on npm <ExternalShiftIcon />
              </a>
            </p>
          </section>

          <section className={sys.editorialSection}>
            <h2 className={sys.sectionTitle} data-reveal-item="">
              Quick example
            </h2>
            <p className={sys.prose} data-reveal-item="">
              Search for a topic, open a case and load its exact fixture input.
              JSON and text fixtures return strings with original whitespace
              intact; binary fixtures return a fresh <code>Uint8Array</code>.
            </p>
            <CodeBlock
              code={`import { getCase, getFixture, searchCases } from "@oddstate/core";

const results = searchCases("date UTC", { category: "dates-and-times" });
const edgeCase = getCase("date-only-utc");
const fixture = getFixture("date-only-utc", "date-inputs");

console.log(results.length, edgeCase?.title, fixture?.content);`}
              label="TypeScript / ESM"
              accent="iris"
              tone="dark"
              reveal
            />
          </section>

          <section className={sys.editorialSection}>
            <h2 className={sys.sectionTitle} data-reveal-item="">
              API functions
            </h2>
            <p className={sys.prose} data-reveal-item="">
              IDs are exact and case-sensitive. Every call returns a fresh copy,
              so modifying a result never affects later lookups.
            </p>
            <ul className={sys.itemGrid}>
              <li className={sys.itemEntry} data-reveal-item="">
                <span className={sys.itemKey}>getCase(id)</span>
                <p className={sys.itemDesc}>
                  Metadata, verification evidence and Markdown text, or{" "}
                  <code>undefined</code>.
                </p>
              </li>
              <li className={sys.itemEntry} data-reveal-item="">
                <span className={sys.itemKey}>listCategories()</span>
                <p className={sys.itemDesc}>
                  All 7 categories in registry order.
                </p>
              </li>
              <li className={sys.itemEntry} data-reveal-item="">
                <span className={sys.itemKey}>listCases(filters?)</span>
                <p className={sys.itemDesc}>
                  Case summaries sorted by ID. Accepts <code>category</code> and{" "}
                  <code>nodeMajor</code>.
                </p>
              </li>
              <li className={sys.itemEntry} data-reveal-item="">
                <span className={sys.itemKey}>searchCases(q, filters?)</span>
                <p className={sys.itemDesc}>
                  Matching summaries ranked by relevance, then ID.
                </p>
              </li>
              <li className={sys.itemEntry} data-reveal-item="">
                <span className={sys.itemKey}>getRelatedCases(id)</span>
                <p className={sys.itemDesc}>
                  Directly linked cases in their declared order, or{" "}
                  <code>[]</code>.
                </p>
              </li>
              <li className={sys.itemEntry} data-reveal-item="">
                <span className={sys.itemKey}>getFixture(caseId, id)</span>
                <p className={sys.itemDesc}>
                  Fixture metadata with exact string or <code>Uint8Array</code>{" "}
                  content, or <code>undefined</code>.
                </p>
              </li>
            </ul>
          </section>

          <section className={sys.editorialSection}>
            <h2 className={sys.sectionTitle} data-reveal-item="">
              Browser search
            </h2>
            <p className={sys.prose} data-reveal-item="">
              Import <code>@oddstate/core/search</code> when a web UI only needs
              search. It keeps full Markdown text, evidence records and binary
              fixtures out of the browser bundle.
            </p>
            <CodeBlock
              code={`import { searchCases } from "@oddstate/core/search";

const matches = searchCases("TextDecoder split", {
  category: "text-and-encoding",
});`}
              label="@oddstate/core/search"
              accent="glacier"
              reveal
            />
          </section>

          <section className={sys.editorialSection}>
            <ProgressiveDisclosure
              title="How search scores matches"
              meta="3 · 2 · 1 pts"
              reveal
            >
              <p className={sys.prose}>
                Search compares lowercase, NFC-normalised whole words while
                keeping code points like <code>U+FFFD</code> together. Each word
                scores 3 points in a case ID or title, 2 in the summary and 1 in
                Markdown or fixture IDs. If nothing matches exactly, it drops
                common connecting words and folds simple plurals and spelling
                variants like <code>normalisation</code> and{" "}
                <code>normalization</code>.
              </p>
            </ProgressiveDisclosure>

            <ProgressiveDisclosure
              title="Measured browser bundle sizes"
              meta="91.8 KB vs 3.28 MB"
              reveal
            >
              <p className={sys.prose}>
                Measured with{" "}
                <code>node scripts/measure-search-bundle.mts</code> on seeded
                test corpora (Webpack 5.98.0 and Next&apos;s bundled SWC on Node
                24.22.3):
              </p>
              <ul className={sys.miniStrip}>
                <li className={sys.miniStripItem} data-accent="glacier">
                  <span className={sys.miniStripKey}>
                    3,000 cases · 1 KB bin
                  </span>
                  <span className={sys.miniStripVal}>
                    Full: <code>3,281,129 B</code> gzip · Search:{" "}
                    <code>91,862 B</code> gzip
                  </span>
                </li>
                <li className={sys.miniStripItem} data-accent="iris">
                  <span className={sys.miniStripKey}>
                    1,000 cases · 16 KB bin
                  </span>
                  <span className={sys.miniStripVal}>
                    Full: <code>17,381,848 B</code> gzip · Search:{" "}
                    <code>33,442 B</code> gzip
                  </span>
                </li>
              </ul>
            </ProgressiveDisclosure>
          </section>
        </div>

        <nav
          className={styles.nextToolRow}
          aria-label="Adjacent tools"
          data-reveal-item=""
        >
          <Link href="/tools/cli" className={sys.inlineAction}>
            <span>CLI guide</span>
            <FaultStepIcon />
          </Link>
          <Link href="/tools/agent-skill" className={sys.inlineAction}>
            <span>Next: Agent skill</span>
            <FaultStepIcon />
          </Link>
        </nav>
      </div>
    </PageShell>
  );
}

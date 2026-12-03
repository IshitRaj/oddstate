import type { Metadata } from "next";
import {
  BackLink,
  NumeralStamp,
  SteppedDivider,
} from "@/components/editorial/editorial-primitives";
import sys from "@/components/editorial/editorial-system.module.css";
import { PageShell } from "@/components/shared/page-shell";
import { FixtureExplorer } from "@/components/tools/fixture-explorer";
import { getAllFixtureEntries, getOrderedCategories } from "@/lib/corpus";

export const metadata: Metadata = {
  title: "Fixtures | Oddstate",
  description:
    "Inspect and download every JSON, text and binary fixture file from Oddstate.",
};

export default function FixturesToolPage() {
  const fixtures = getAllFixtureEntries();
  const categories = getOrderedCategories().map(({ id, title }) => ({
    id,
    title,
  }));

  return (
    <PageShell activeRoute="tools">
      <div className={sys.page}>
        <BackLink href="/tools" label="Tools" />

        <header
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "24px",
            flexWrap: "wrap",
          }}
          data-reveal-item=""
        >
          <div>
            <h1 className={sys.displayTitle}>
              Fixtures<span className={sys.irisPeriod}>.</span>
            </h1>
            <p className={sys.lead}>
              Click any specimen to inspect the full file, copy it, or download
              the exact bytes.
            </p>
          </div>

          <NumeralStamp
            value={fixtures.length}
            caption="files"
            tone="glacier"
          />
        </header>

        <SteppedDivider />

        <FixtureExplorer fixtures={fixtures} categories={categories} />
      </div>
    </PageShell>
  );
}

import type { Metadata } from "next";
import { exploreData } from "@/components/explore/explore-data";
import { ExploreWorkbench } from "@/components/explore/explore-workbench";
import { PageShell } from "@/components/shared/page-shell";

export const metadata: Metadata = {
  title: "Explore | Oddstate",
  description:
    "Search and browse verified software edge cases, primary specifications and reusable test fixtures across seven domains.",
};

export default function ExplorePage() {
  return (
    <PageShell activeRoute="explore">
      <ExploreWorkbench data={exploreData} />
    </PageShell>
  );
}

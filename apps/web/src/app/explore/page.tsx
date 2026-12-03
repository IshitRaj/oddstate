import { exploreData } from "@/components/explore/explore-data";
import { ExploreWorkbench } from "@/components/explore/explore-workbench";
import { PageShell } from "@/components/shared/page-shell";

import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/explore");

export default function ExplorePage() {
  return (
    <PageShell activeRoute="explore">
      <ExploreWorkbench data={exploreData} />
    </PageShell>
  );
}

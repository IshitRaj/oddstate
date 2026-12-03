import { verifiedProofData } from "@/components/home/verified-proof-data";
import { releaseUrl, releaseVersion, repositoryUrl } from "@/lib/routes";

export interface FooterLink {
  label: string;
  href: string;
  external: boolean;
  icon?: "github" | undefined;
}

export interface FooterGroup {
  id: string;
  label: string;
  links: readonly FooterLink[];
}

const groups: readonly FooterGroup[] = [
  {
    id: "navigate",
    label: "Navigate",
    links: [
      { label: "Explore", href: "/explore", external: false },
      { label: "Guides", href: "/guides", external: false },
      { label: "Verification", href: "/verification", external: false },
      { label: "About", href: "/about", external: false },
    ],
  },
  {
    id: "developers",
    label: "Developers",
    links: [
      { label: "Fixtures", href: "/tools/fixtures", external: false },
      { label: "CLI", href: "/tools/cli", external: false },
      { label: "Core library", href: "/tools/core", external: false },
      { label: "Agent skill", href: "/tools/agent-skill", external: false },
    ],
  },
  {
    id: "open-source",
    label: "Open source",
    links: [
      {
        label: "GitHub",
        href: repositoryUrl,
        external: true,
        icon: "github",
      },
      {
        label: `${releaseVersion} release`,
        href: releaseUrl,
        external: true,
      },
      { label: "Contribute a case", href: "/contribute", external: false },
      {
        label: "Content standard",
        href: "/guides/content-standard",
        external: false,
      },
    ],
  },
];

// Build-time verified footer links and live corpus counts.
export const footerData = {
  groups,
  totalCases: verifiedProofData.totalCases,
  domainCount: verifiedProofData.domainCount,
} as const;

export type FooterData = typeof footerData;

import type { Metadata } from "next";

export const siteUrl = "https://oddstate.dev";

type SharingImage = "site" | "cases" | "guides";

const sharingImages = {
  site: { url: "/share/oddstate.png", alt: "Oddstate | Software edge cases" },
  cases: { url: "/share/cases.png", alt: "Oddstate | Reproducible edge cases" },
  guides: {
    url: "/share/guides.png",
    alt: "Oddstate | Guides for testing edge cases",
  },
} satisfies Record<SharingImage, { url: string; alt: string }>;

export const staticPages = {
  "/": {
    title: "Software edge cases explained with tests and fixtures",
    description:
      "Find out why JavaScript, SQLite and web APIs behave unexpectedly. Run small examples and download the inputs for your own tests.",
  },
  "/about": {
    title: "About Oddstate and its test fixtures",
    description:
      "See how Oddstate explains software bugs and unexpected results with runnable examples, original sources and open licences.",
  },
  "/contribute": {
    title: "Contribute a software edge case",
    description:
      "Share a software edge case with Oddstate. Start with a small input, explain the behaviour, and add a runnable test.",
  },
  "/explore": {
    title: "Find edge cases by API, error or symptom",
    description:
      "Search examples of JavaScript errors, SQL queries, date changes, Unicode, file paths and HTTP responses. Each case includes a runnable test.",
  },
  "/guides": {
    title: "Guides to testing software edge cases",
    description:
      "Turn unexpected results into regression tests for dates, time zones, Unicode, JSON, CSV and SQL.",
    image: "guides",
  },
  "/tools": {
    title: "Developer tools for testing edge cases",
    description:
      "Browse test fixtures, search from the terminal, load cases in JavaScript or TypeScript, or install the Oddstate agent skill.",
  },
  "/tools/agent-skill": {
    title: "Coding agent skill for software edge cases",
    description:
      "Download the Oddstate skill to look up verified edge cases and export test fixtures from Codex and other compatible coding agents.",
  },
  "/tools/cli": {
    title: "Command-line tool for software edge cases",
    description:
      "Install the Oddstate CLI from npm to search software edge cases offline, check verification evidence, and export exact fixture bytes.",
  },
  "/tools/core": {
    title: "Use @oddstate/core in JavaScript and TypeScript",
    description:
      "Use @oddstate/core to look up cases and load exact fixtures in JavaScript or TypeScript. The library includes a browser search entry point.",
  },
  "/tools/fixtures": {
    title: "Download JSON, text and binary test fixtures",
    description:
      "Inspect and download original JSON, text, and binary fixtures from verified Oddstate cases, with their exact bytes preserved.",
    image: "cases",
  },
  "/verification": {
    title: "How we verify software edge cases",
    description:
      "See how Oddstate runs case reproducers, records Node.js and time-zone evidence, and checks the corpus before a build.",
  },
} as const satisfies Record<string, PageDetails>;

interface PageDetails {
  title: string;
  description: string;
  image?: SharingImage;
  article?: boolean;
}

export function siteAddress(path: string): string {
  return new URL(path, siteUrl).href;
}

export function pageMetadata(path: string, details: PageDetails): Metadata {
  const { title, description, image = "site", article = false } = details;
  const pageTitle = `${title} | Oddstate`;
  const url = siteAddress(path);
  const sharingImage = sharingImages[image];

  return {
    title: pageTitle,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: article ? "article" : "website",
      siteName: "Oddstate",
      title: pageTitle,
      description,
      url,
      images: [
        { ...sharingImage, width: 1200, height: 630, type: "image/png" },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: [sharingImage],
    },
  };
}

export function staticPageMetadata(path: keyof typeof staticPages): Metadata {
  return pageMetadata(path, staticPages[path]);
}

"use client";

import { useEffect, useState } from "react";

import { OddGitHubIcon, OddStarIcon } from "@/components/oddstate-icons";
import styles from "./navigation.module.css";

const repoSlug = "IshitRaj/oddstate";
const repoUrl = `https://github.com/${repoSlug}`;
const cacheKey = `oddstate:github-stars:${repoSlug}`;

function formatStarCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }

  return String(count);
}

function readCachedStars(): number | null {
  try {
    const raw = window.sessionStorage.getItem(cacheKey);

    if (raw === null) {
      return null;
    }

    const parsed = Number(raw);

    return Number.isInteger(parsed) && parsed >= 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function GitHubStarButton({
  compact = false,
  onNavigate,
}: {
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadStars() {
      const cached = readCachedStars();

      if (cached !== null) {
        await Promise.resolve();

        if (!controller.signal.aborted) {
          setStars(cached);
        }

        return;
      }

      try {
        const response = await fetch(
          `https://api.github.com/repos/${repoSlug}`,
          {
            headers: { Accept: "application/vnd.github+json" },
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          return;
        }

        const data: unknown = await response.json();

        if (
          typeof data === "object" &&
          data !== null &&
          "stargazers_count" in data &&
          typeof data.stargazers_count === "number" &&
          Number.isInteger(data.stargazers_count) &&
          data.stargazers_count >= 0
        ) {
          setStars(data.stargazers_count);

          try {
            window.sessionStorage.setItem(
              cacheKey,
              String(data.stargazers_count),
            );
          } catch {
            // Ignore storage errors in private browsing contexts.
          }
        }
      } catch {
        // Leave the fallback label visible when offline or rate-limited.
      }
    }

    void loadStars();

    return () => {
      controller.abort();
    };
  }, []);

  const starLabel = stars === null ? "Star" : formatStarCount(stars);
  const accessibleLabel =
    stars === null
      ? "Star Oddstate on GitHub"
      : `Oddstate on GitHub, ${stars} ${stars === 1 ? "star" : "stars"}`;

  return (
    <a
      className={compact ? styles.githubPillCompact : styles.githubPill}
      href={repoUrl}
      aria-label={accessibleLabel}
      onClick={onNavigate}
    >
      <span className={styles.githubIdentity}>
        <OddGitHubIcon className={styles.githubMark} />
        {!compact && <span>GitHub</span>}
      </span>
      <span className={styles.githubStarCell}>
        <OddStarIcon className={styles.starIcon} />
        <span className={styles.starCount}>{starLabel}</span>
      </span>
    </a>
  );
}

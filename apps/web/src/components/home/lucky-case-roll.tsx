"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";

import type { CategoryId, CollectionCaseRef } from "./corpus-atlas-data";
import styles from "./corpus-atlas.module.css";

function LuckyDieIcon({ className }: { className?: string | undefined }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="2.75"
        y="2.75"
        width="14.5"
        height="14.5"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect x="6.25" y="6.25" width="2.4" height="2.4" fill="currentColor" />
      <rect x="11.35" y="11.35" width="2.4" height="2.4" fill="currentColor" />
      <circle cx="12.55" cy="7.45" r="1.55" fill="#B7E9E1" />
    </svg>
  );
}

function pickRandomCase(
  cases: CollectionCaseRef[],
  excludeId?: string,
): CollectionCaseRef | undefined {
  if (cases.length === 0) {
    return undefined;
  }

  if (cases.length === 1) {
    return cases[0];
  }

  let candidate = cases[Math.floor(Math.random() * cases.length)];

  while (candidate && candidate.id === excludeId) {
    candidate = cases[Math.floor(Math.random() * cases.length)];
  }

  return candidate;
}

export function LuckyCaseRoll({ cases }: { cases: CollectionCaseRef[] }) {
  const router = useRouter();
  const [luckyCase, setLuckyCase] = useState<CollectionCaseRef | undefined>(
    cases[0],
  );
  const [hasRolled, setHasRolled] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [highlightedCategory, setHighlightedCategory] =
    useState<CategoryId | null>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const rollIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rollIntervalRef.current !== null) {
        window.clearInterval(rollIntervalRef.current);
      }
    };
  }, []);

  // Synchronise the lucky-target highlight on server-rendered category rows without hydrating them.
  useEffect(() => {
    const section = groupRef.current?.closest("section");

    if (!section) {
      return;
    }

    const items = section.querySelectorAll<HTMLElement>("[data-category-id]");

    for (const item of items) {
      item.dataset.lucky = String(
        item.dataset.categoryId === highlightedCategory,
      );
    }
  }, [highlightedCategory]);

  function clearRollInterval() {
    if (rollIntervalRef.current !== null) {
      window.clearInterval(rollIntervalRef.current);
      rollIntervalRef.current = null;
    }
  }

  function startLuckyRoll() {
    clearRollInterval();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      const next = pickRandomCase(cases, luckyCase?.id);

      if (next) {
        setHasRolled(true);
        setLuckyCase(next);
        setHighlightedCategory(next.categoryId);
      }

      return;
    }

    setRolling(true);
    setHasRolled(true);
    let ticks = 0;
    const totalTicks = 5;
    let currentId = luckyCase?.id;

    rollIntervalRef.current = window.setInterval(() => {
      ticks += 1;
      const next = pickRandomCase(cases, currentId);

      if (next) {
        currentId = next.id;
        setLuckyCase(next);
        setHighlightedCategory(next.categoryId);
      }

      if (ticks >= totalTicks) {
        clearRollInterval();
        setRolling(false);
      }
    }, 85);
  }

  function handleLuckyLeave() {
    clearRollInterval();
    setRolling(false);
    setHighlightedCategory(null);
  }

  function handleLuckyClick(event: MouseEvent<HTMLAnchorElement>) {
    clearRollInterval();
    setRolling(false);

    // On touch or direct activation without a prior hover roll, pick a fresh random case immediately.
    if (!hasRolled) {
      const picked = pickRandomCase(cases);

      if (picked) {
        event.preventDefault();
        setHasRolled(true);
        setLuckyCase(picked);
        setHighlightedCategory(picked.categoryId);
        router.push(picked.caseUrl);
      }

      return;
    }

    // Queue a fresh random case after opening the currently previewed one.
    window.setTimeout(() => {
      const next = pickRandomCase(cases, luckyCase?.id);

      if (next) {
        setLuckyCase(next);
      }
    }, 120);
  }

  const luckyHref = luckyCase?.caseUrl ?? "/explore";

  return (
    <div ref={groupRef} className={styles.luckyGroup} data-reveal-item="">
      <Link
        className={styles.luckyButton}
        prefetch={false}
        href={luckyHref}
        data-rolling={rolling}
        aria-label={
          luckyCase
            ? `Surprise me: open random case ${luckyCase.id}`
            : "Surprise me: open a random Oddstate edge case"
        }
        onMouseEnter={startLuckyRoll}
        onFocus={startLuckyRoll}
        onMouseLeave={handleLuckyLeave}
        onBlur={handleLuckyLeave}
        onClick={handleLuckyClick}
      >
        <LuckyDieIcon className={styles.luckyIcon} />
        <span>Surprise me</span>
      </Link>

      <output
        className={styles.luckyPreview}
        data-active={highlightedCategory !== null}
        aria-live="polite"
      >
        {highlightedCategory !== null && luckyCase ? luckyCase.id : ""}
      </output>
    </div>
  );
}

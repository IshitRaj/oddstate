"use client";

import { useCallback, useEffect, useState } from "react";
import type { MouseEvent } from "react";

import { OddSearchIcon } from "@/components/oddstate-icons";
import { SearchSheet } from "./search-sheet";
import styles from "./hero.module.css";

export function HeroSearchTrigger({
  featuredCases,
}: {
  featuredCases: readonly { id: string; title: string }[];
}) {
  const [searchOpen, setSearchOpen] = useState(false);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
  }, []);

  useEffect(() => {
    function handleShortcut(event: globalThis.KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        searchOpen
      ) {
        return;
      }

      const active = document.activeElement;
      const isEditable =
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        (active instanceof HTMLElement && active.isContentEditable);

      if (isEditable) {
        return;
      }

      event.preventDefault();
      setSearchOpen(true);
    }

    window.addEventListener("keydown", handleShortcut);

    return () => {
      window.removeEventListener("keydown", handleShortcut);
    };
  }, [searchOpen]);

  function handleOpenSearch(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    setSearchOpen(true);
  }

  return (
    <>
      <a
        href="/explore"
        className={styles.searchButton}
        aria-label="Search edge cases"
        title="Search edge cases (/)"
        onClick={handleOpenSearch}
      >
        <OddSearchIcon />
      </a>
      <SearchSheet
        featuredCases={featuredCases}
        open={searchOpen}
        onClose={closeSearch}
      />
    </>
  );
}

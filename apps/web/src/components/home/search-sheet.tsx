"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent, KeyboardEvent, MouseEvent } from "react";
import { createPortal } from "react-dom";
import type { searchCases } from "@oddstate/core/search";

import {
  FaultStepIcon,
  OddCloseIcon,
  OddSearchIcon,
} from "@/components/oddstate-icons";
import { casePath } from "@/lib/routes";
import styles from "./search-sheet.module.css";

const emptySubscribe = () => () => {};

export function SearchSheet({
  open,
  featuredCases,
  onClose,
}: {
  featuredCases: readonly { id: string; title: string }[];
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<typeof searchCases>();
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (open && !search) {
      void import("@oddstate/core/search").then(
        ({ searchCases }) => setSearch(() => searchCases),
        () => setUnavailable(true),
      );
    }
  }, [open, search]);

  useEffect(() => {
    const overlay = overlayRef.current;

    if (overlay) {
      overlay.inert = !open;
    }

    if (!open) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus({ preventScroll: true });

    function handleGlobalKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    }

    window.addEventListener("keydown", handleGlobalKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleGlobalKeyDown);
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  function handleClose() {
    onClose();
  }

  function handleOverlayClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === overlayRef.current) {
      handleClose();
    }
  }

  function handlePanelKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab" || !panelRef.current) {
      return;
    }

    const controls = panelRef.current.querySelectorAll<HTMLElement>(
      "input:not([disabled]), a[href], button:not([disabled])",
    );
    const first = controls.item(0);
    const last = controls.item(controls.length - 1);

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  function handleTransitionEnd() {
    if (!open && query.length > 0) {
      setQuery("");
    }
  }

  const trimmed = query.trim();
  const matches = trimmed ? (search?.(trimmed) ?? []) : featuredCases;
  const visibleMatches = matches.slice(0, 8);
  const exploreHref = trimmed
    ? `/explore?q=${encodeURIComponent(trimmed)}`
    : "/explore";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    handleClose();

    if (trimmed && matches.length === 1 && matches[0]) {
      router.push(casePath(matches[0].id));
      return;
    }

    router.push(exploreHref);
  }

  const dialogMarkup = (
    <div
      ref={overlayRef}
      className={styles.overlay}
      data-open={open}
      role="dialog"
      aria-modal="true"
      aria-hidden={!open}
      aria-label="Search Oddstate edge cases"
      onClick={handleOverlayClick}
      onTransitionEnd={handleTransitionEnd}
    >
      <div
        ref={panelRef}
        className={styles.panel}
        onKeyDown={handlePanelKeyDown}
      >
        <form className={styles.searchBar} onSubmit={handleSubmit}>
          <OddSearchIcon className={styles.searchIcon} />
          <input
            ref={inputRef}
            className={styles.input}
            type="text"
            inputMode="search"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search edge cases, APIs or symptoms..."
            aria-label="Search edge cases"
          />
          <button
            type="button"
            className={styles.closeButton}
            onClick={handleClose}
            aria-label="Close search"
          >
            <OddCloseIcon />
          </button>
        </form>

        <div className={styles.results}>
          {trimmed && !search ? (
            <p className={styles.empty} role="status">
              {unavailable
                ? "Search could not load. Open Explore to browse by topic."
                : "Loading search…"}
            </p>
          ) : visibleMatches.length > 0 ? (
            <ul className={styles.list}>
              {visibleMatches.map((item) => (
                <li key={item.id}>
                  <Link
                    className={styles.resultLink}
                    prefetch={false}
                    href={casePath(item.id)}
                    onClick={handleClose}
                  >
                    <span className={styles.resultText}>
                      <span className={styles.resultTitle}>{item.title}</span>
                      <code className={styles.resultId}>{item.id}</code>
                    </span>
                    <FaultStepIcon className={styles.resultIcon} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>
              No matching cases for &ldquo;{trimmed}&rdquo;.
            </p>
          )}
        </div>

        <div className={styles.footer}>
          <Link
            className={styles.repoSearchLink}
            href={exploreHref}
            prefetch={false}
            onClick={handleClose}
          >
            <span>
              {trimmed && search
                ? `View ${matches.length === 1 ? "1 match" : `all ${matches.length} matches`} on Explore`
                : "Browse every case on Explore"}
            </span>
            <FaultStepIcon />
          </Link>
        </div>
      </div>
    </div>
  );

  if (!isClient) {
    return null;
  }

  return createPortal(dialogMarkup, document.body);
}

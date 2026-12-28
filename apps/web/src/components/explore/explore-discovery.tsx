"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FaultStepIcon } from "@/components/oddstate-icons";
import { casePath } from "@/lib/routes";
import styles from "./explore-page.module.css";
import type { ExploreCaseItem } from "./explore-data";

const pageSize = 8;
const lastRandomStorageKey = "oddstate:last-random-case";

interface CategoryMeta {
  id: string;
  title: string;
}

type Result = Pick<ExploreCaseItem, "id" | "category" | "title">;

/** Only the current page of titles needs DOM nodes. Full text search loads on demand. */
export function ExploreDiscovery({
  cases,
  categories,
}: {
  cases: readonly Result[];
  categories: readonly CategoryMeta[];
}) {
  const router = useRouter();
  const [visible, setVisible] = useState<readonly Result[]>(() =>
    cases.slice(0, pageSize),
  );
  const categoryTitles = new Map(
    categories.map(({ id, title }) => [id, title]),
  );
  const focusIndex = useRef<number | null>(null);
  const previousHeight = useRef<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }
    if (focusIndex.current !== null) {
      list.querySelectorAll("a")[focusIndex.current]?.focus();
      focusIndex.current = null;
    }
    const height = previousHeight.current;
    previousHeight.current = null;
    if (
      height === null ||
      typeof list.animate !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const animations = [
      list.animate(
        [
          { height: height + "px" },
          { height: list.getBoundingClientRect().height + "px" },
        ],
        { duration: 280, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      ),
    ];
    for (const row of list.children) {
      if (row.getAttribute("data-reveal") !== "armed") {
        animations.push(
          row.animate(
            [
              { opacity: 0, transform: "translateY(14px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            {
              duration: 380,
              delay: (animations.length - 1) * 45,
              fill: "backwards",
              easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            },
          ),
        );
      }
    }
    return () => {
      for (const animation of animations) {
        animation.cancel();
      }
    };
  }, [visible]);

  useEffect(() => {
    const root = document.getElementById("curiosity-shelf");
    const form = root?.querySelector<HTMLFormElement>("[data-shelf-search]");
    const input = root?.querySelector<HTMLInputElement>("#collection-search");
    const clearButton =
      root?.querySelector<HTMLButtonElement>("[data-shelf-clear]");
    const collection = root?.querySelector<HTMLElement>("#collection");
    const list = listRef.current;
    const status = root?.querySelector<HTMLElement>("[data-shelf-status]");
    const countNumber = root?.querySelector<HTMLElement>(
      "[data-shelf-count-number]",
    );
    const countLabel = root?.querySelector<HTMLElement>(
      "[data-shelf-count-label]",
    );
    const empty = root?.querySelector<HTMLElement>("[data-shelf-empty]");
    const more = root?.querySelector<HTMLButtonElement>("[data-shelf-more]");
    const random = root?.querySelector<HTMLButtonElement>(
      "[data-shelf-random]",
    );
    const notes = Array.from(
      root?.querySelectorAll<HTMLElement>("[data-domain-note]") ?? [],
    );

    if (
      !root ||
      !form ||
      !input ||
      !clearButton ||
      !collection ||
      !list ||
      !status ||
      !countNumber ||
      !countLabel ||
      !empty ||
      !more ||
      !random
    ) {
      return;
    }

    const elements = {
      root,
      input,
      clearButton,
      list,
      status,
      countNumber,
      countLabel,
      empty,
      more,
    };

    const categoryIds = new Set(categories.map(({ id }) => id));
    const controls = Array.from(
      root.querySelectorAll<HTMLButtonElement>("[data-category]"),
    );
    const categoryRail = root.querySelector<HTMLElement>(
      "[data-shelf-categories]",
    );
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function updateSculpturalCount(total: number, label: string) {
      const digits = String(total);
      const lead = digits.slice(0, -1);
      const tail = digits.slice(-1);
      const spans = elements.countNumber.querySelectorAll("span");
      const firstSpan = spans.item(0);
      const tailSpan = spans.item(1);

      if (firstSpan && tailSpan) {
        const changed = tailSpan.textContent !== tail;

        firstSpan.textContent = lead;
        tailSpan.textContent = tail;

        // The tail digit steps in from below, like a slat settling into place.
        if (
          changed &&
          !reducedMotion.matches &&
          typeof tailSpan.animate === "function"
        ) {
          tailSpan.animate(
            [
              { transform: "translateY(0.28em)", opacity: 0.4 },
              { transform: "translateY(0)", opacity: 1 },
            ],
            { duration: 280, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          );
        }
      }

      elements.countLabel.textContent = label;
    }

    const abort = new AbortController();
    const options = { signal: abort.signal };
    let category = "";
    let limit = pageSize;
    let search: typeof import("@oddstate/core/search").searchCases | undefined;
    let loading = false;

    function loadSearch() {
      if (search || loading) {
        return;
      }

      loading = true;
      void import("@oddstate/core/search").then(
        ({ searchCases }) => {
          if (abort.signal.aborted) {
            return;
          }

          loading = false;
          search = searchCases;
          if (elements.input.value.trim()) {
            render();
          }
        },
        () => {
          loading = false;
          if (!abort.signal.aborted && elements.input.value.trim()) {
            elements.root.dataset.searchError = "true";
            elements.status.textContent =
              "Search unavailable. Try again or browse by category.";
          }
        },
      );
    }

    function render(animate = false) {
      delete elements.root.dataset.searchError;
      const query = elements.input.value.trim();
      if (query && !search) {
        elements.empty.hidden = true;
        elements.more.hidden = true;
        loadSearch();
        elements.status.textContent = "Loading search";
        elements.clearButton.hidden = false;
        return;
      }

      const matches =
        query && search
          ? search(query, category ? { category } : {})
          : cases.filter((item) => !category || item.category === category);

      const next = matches.slice(0, limit);
      previousHeight.current = animate
        ? elements.list.getBoundingClientRect().height
        : null;
      setVisible(next);

      for (const control of controls) {
        control.setAttribute(
          "aria-pressed",
          String(control.dataset.category === category),
        );
      }

      elements.clearButton.hidden = query.length === 0;
      elements.root.dataset.searching = String(query.length > 0);
      elements.root.dataset.filtered = String(Boolean(category));
      updateSculpturalCount(
        matches.length,
        matches.length === 1 ? "case" : "cases",
      );

      // When no domain is chosen the last note stays in place so it can collapse
      // smoothly; the page's `data-filtered` attribute drives that transition.
      if (category) {
        for (const note of notes) {
          note.hidden = note.dataset.domainNote !== category;
        }
      }

      elements.status.textContent =
        matches.length === 0
          ? "No matching cases"
          : `Showing ${next.length} of ${matches.length} ${matches.length === 1 ? "case" : "cases"}${query ? ` for “${query}”` : ""}`;
      elements.empty.hidden = matches.length > 0;
      elements.more.hidden = limit >= matches.length;
    }

    function updateUrl() {
      const url = new URL(window.location.href);
      const query = elements.input.value.trim();
      if (query) {
        url.searchParams.set("q", query);
      } else {
        url.searchParams.delete("q");
      }
      if (category) {
        url.searchParams.set("category", category);
      } else {
        url.searchParams.delete("category");
      }
      window.history.replaceState(null, "", url);
    }

    function readUrl() {
      const params = new URLSearchParams(window.location.search);
      elements.input.value = params.get("q") ?? "";
      const requested = params.get("category") ?? "";
      category = categoryIds.has(requested) ? requested : "";
      limit = pageSize;

      render();

      const selected = controls.find(
        (control) => control.dataset.category === category,
      );
      if (categoryRail && selected && category) {
        categoryRail.scrollBy({
          left:
            selected.getBoundingClientRect().left -
            categoryRail.getBoundingClientRect().left -
            4,
          behavior: "auto",
        });
      }
    }

    random.disabled = false;
    input.disabled = false;
    readUrl();
    window.addEventListener("popstate", readUrl, options);
    input.addEventListener("focus", loadSearch, options);

    input.addEventListener(
      "input",
      () => {
        limit = pageSize;

        render();
        updateUrl();
      },
      options,
    );

    clearButton.addEventListener(
      "click",
      () => {
        input.value = "";
        limit = pageSize;

        render(true);
        updateUrl();
        input.focus();
      },
      options,
    );

    form.addEventListener(
      "submit",
      (event) => {
        event.preventDefault();
        collection.scrollIntoView({ block: "start" });
      },
      options,
    );

    for (const control of controls) {
      control.addEventListener(
        "click",
        () => {
          if (elements.root.dataset.searchError) {
            input.value = "";
          }
          const nextCategory = control.dataset.category ?? "";
          category =
            nextCategory && nextCategory === category ? "" : nextCategory;
          limit = pageSize;

          render(true);
          updateUrl();
        },
        options,
      );
    }

    more.addEventListener(
      "click",
      () => {
        focusIndex.current = limit;
        limit += pageSize;
        render();
      },
      options,
    );

    random.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        let lastId = "";

        try {
          lastId = window.sessionStorage.getItem(lastRandomStorageKey) ?? "";
        } catch {
          // Ignore storage access errors in restricted browsing modes.
        }

        const pool =
          cases.length > 1 ? cases.filter((item) => item.id !== lastId) : cases;
        const picked = pool[Math.floor(Math.random() * pool.length)];

        if (picked) {
          try {
            window.sessionStorage.setItem(lastRandomStorageKey, picked.id);
          } catch {
            // Ignore storage access errors.
          }

          router.push(casePath(picked.id));
        }
      },
      options,
    );

    window.addEventListener(
      "keydown",
      (event) => {
        const target = event.target;
        const isEditing =
          target instanceof HTMLElement &&
          (target.matches("input, textarea, select") ||
            target.isContentEditable);
        if (
          event.key === "/" &&
          !isEditing &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.altKey
        ) {
          event.preventDefault();
          input.focus();
        }
        if (event.key === "Escape" && target === input) {
          input.value = "";
          limit = pageSize;

          render();
          updateUrl();
        }
      },
      options,
    );

    return () => {
      abort.abort();
    };
  }, [cases, categories, router]);

  return (
    <ul className={styles.caseList} ref={listRef} id="collection-results">
      {visible.map((item) => (
        <li key={item.id} data-case-id={item.id} data-reveal-item="offscreen">
          <Link
            prefetch={false}
            href={casePath(item.id)}
            className={styles.caseLink}
          >
            <span>
              <span className={styles.caseCategory}>
                {categoryTitles.get(item.category)}
              </span>
              <span className={styles.caseTitle}>{item.title}</span>
            </span>
            <FaultStepIcon />
          </Link>
        </li>
      ))}
    </ul>
  );
}

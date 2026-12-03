"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { searchCases } from "@oddstate/core/search";
import type { ExploreCaseItem } from "./explore-data";

const pageSize = 8;
const lastRandomStorageKey = "oddstate:last-random-case";

interface CategoryMeta {
  id: string;
  title: string;
  categoryUrl: string;
}

/** Enhances the static Explore listing without moving corpus copy into the client bundle. */
export function ExploreDiscovery({
  cases,
  categories,
}: {
  cases: readonly Pick<ExploreCaseItem, "id" | "category" | "caseUrl">[];
  categories: readonly CategoryMeta[];
}) {
  const router = useRouter();

  useEffect(() => {
    const root = document.getElementById("curiosity-shelf");
    const form = root?.querySelector<HTMLFormElement>("[data-shelf-search]");
    const input = root?.querySelector<HTMLInputElement>("#collection-search");
    const clearButton =
      root?.querySelector<HTMLButtonElement>("[data-shelf-clear]");
    const collection = root?.querySelector<HTMLElement>("#collection");
    const list = root?.querySelector<HTMLUListElement>("#collection-results");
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

    const categoryMap = new Map(categories.map((cat) => [cat.id, cat]));
    const controls = Array.from(
      root.querySelectorAll<HTMLButtonElement>("[data-category]"),
    );
    const rows = new Map(
      Array.from(list.querySelectorAll<HTMLLIElement>("[data-case-id]")).map(
        (row) => [row.dataset.caseId, row],
      ),
    );
    const categoryRail = root.querySelector<HTMLElement>(
      "[data-shelf-categories]",
    );
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const resultAnimations = new Set<Animation>();

    function stopResultAnimations() {
      for (const animation of resultAnimations) {
        animation.cancel();
      }
      resultAnimations.clear();
    }

    function animateResult(
      element: HTMLElement,
      frames: Keyframe[],
      options?: KeyframeAnimationOptions,
    ) {
      const animation = element.animate(frames, {
        duration: 280,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        ...options,
      });
      resultAnimations.add(animation);
      animation.onfinish = () => resultAnimations.delete(animation);
    }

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
    let randomId: string | undefined;

    function render(animate = false) {
      const previousHeight = elements.list.getBoundingClientRect().height;
      stopResultAnimations();
      const query = elements.input.value.trim();
      const matches = randomId
        ? cases.filter((item) => item.id === randomId)
        : query
          ? searchCases(query, category ? { category } : {})
          : cases.filter((item) => !category || item.category === category);
      const visible = matches.slice(0, limit);

      for (const row of rows.values()) {
        row.hidden = true;
      }

      for (const item of visible) {
        const row = rows.get(item.id);
        if (row) {
          row.hidden = false;
          elements.list.append(row);
        }
      }

      for (const control of controls) {
        control.setAttribute(
          "aria-pressed",
          String(control.dataset.category === category),
        );
      }

      elements.clearButton.hidden = query.length === 0;
      elements.root.dataset.searching = String(
        query.length > 0 || Boolean(randomId),
      );
      elements.root.dataset.random = String(Boolean(randomId));
      elements.root.dataset.filtered = String(Boolean(category));

      if (randomId) {
        updateSculpturalCount(1, "random pick");
      } else {
        updateSculpturalCount(
          matches.length,
          matches.length === 1 ? "case" : "cases",
        );
      }

      // When no domain is chosen the last note stays in place so it can collapse
      // smoothly; the page's `data-filtered` attribute drives that transition.
      if (category) {
        for (const note of notes) {
          note.hidden = note.dataset.domainNote !== category;
        }
      }

      elements.status.textContent = randomId
        ? "A random discovery from the collection"
        : matches.length === 0
          ? "No matching cases"
          : `Showing ${visible.length} of ${matches.length} ${matches.length === 1 ? "case" : "cases"}${query ? ` for “${query}”` : ""}`;
      elements.empty.hidden = matches.length > 0;
      elements.more.hidden = limit >= matches.length;

      if (
        animate &&
        !reducedMotion.matches &&
        typeof elements.list.animate === "function"
      ) {
        const nextHeight = elements.list.getBoundingClientRect().height;
        animateResult(elements.list, [
          { height: `${previousHeight}px` },
          { height: `${nextHeight}px` },
        ]);
        let visibleIndex = 0;
        for (const item of visible) {
          const row = rows.get(item.id);
          if (row && row.dataset.reveal === "visible") {
            animateResult(
              row,
              [
                { opacity: 0, transform: "translateY(14px)" },
                { opacity: 1, transform: "translateY(0)" },
              ],
              {
                duration: 380,
                delay: visibleIndex * 45,
                fill: "backwards",
              },
            );
            visibleIndex += 1;
          }
        }
      }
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
      category = categoryMap.has(requested) ? requested : "";
      limit = pageSize;
      randomId = undefined;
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
    reducedMotion.addEventListener("change", stopResultAnimations, options);

    input.addEventListener(
      "input",
      () => {
        limit = pageSize;
        randomId = undefined;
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
        randomId = undefined;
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
          const nextCategory = control.dataset.category ?? "";
          category =
            nextCategory && nextCategory === category ? "" : nextCategory;
          limit = pageSize;
          randomId = undefined;
          render(true);
          updateUrl();
        },
        options,
      );
    }

    more.addEventListener(
      "click",
      () => {
        const nextIndex = limit;
        limit += pageSize;
        render();
        const visibleLinks =
          list.querySelectorAll<HTMLAnchorElement>("li:not([hidden]) a");
        visibleLinks[nextIndex]?.focus();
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

          router.push(picked.caseUrl);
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
          randomId = undefined;
          render();
          updateUrl();
        }
      },
      options,
    );

    return () => {
      abort.abort();
      stopResultAnimations();
    };
  }, [cases, categories, router]);

  return null;
}

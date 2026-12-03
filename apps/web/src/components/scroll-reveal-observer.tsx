"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Progressively enhances server-rendered `[data-reveal-item]` elements with
 * element-level scroll reveals. Elements remain fully visible when JavaScript
 * is disabled or when reduced motion is preferred.
 */
export function ScrollRevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const items = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal-item]"),
    );

    if (items.length === 0) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      for (const item of items) {
        item.dataset.reveal = "visible";
      }

      return;
    }

    // Keep already rendered results in view instead of hiding them during hydration.
    const viewportHeight = window.innerHeight;
    const pending = items.filter((item) => {
      if (
        item.dataset.revealItem === "offscreen" &&
        !item.hidden &&
        item.getBoundingClientRect().top < viewportHeight
      ) {
        delete item.dataset.reveal;
        return false;
      }
      return true;
    });

    for (const item of pending) {
      item.dataset.reveal = "armed";
    }

    const pendingFrames: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Reveal elements entering the viewport or already scrolled above it (e.g. fast scroll or hash jump).
          if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) {
            continue;
          }

          const target = entry.target as HTMLElement;
          const frameId = window.requestAnimationFrame(() => {
            target.dataset.reveal = "visible";
          });

          pendingFrames.push(frameId);
          observer.unobserve(target);
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -4% 0px" },
    );

    for (const item of pending) {
      observer.observe(item);
    }

    return () => {
      observer.disconnect();

      for (const frameId of pendingFrames) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [pathname]);

  return null;
}

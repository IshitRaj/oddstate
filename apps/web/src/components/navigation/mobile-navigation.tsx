"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AnimationEvent, KeyboardEvent, SyntheticEvent } from "react";

import {
  ExternalShiftIcon,
  FaultStepIcon,
  OddCloseIcon,
} from "@/components/oddstate-icons";
import { OddstateLogo } from "@/components/oddstate-logo";
import { GitHubStarButton } from "./github-star-button";
import type { ActiveRoute } from "./navigation";
import { navigationLinks } from "./navigation-links";
import styles from "./navigation.module.css";

type MenuState = "closed" | "open" | "closing";

export function MobileNavigation({
  activeRoute = "home",
}: {
  activeRoute?: ActiveRoute;
} = {}) {
  const isHome = activeRoute === "home";
  const dialog = useRef<HTMLDialogElement>(null);
  const triggerButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [menuState, setMenuState] = useState<MenuState>("closed");

  const finalizeClose = useCallback(() => {
    if (dialog.current?.open) {
      dialog.current.close();
    }

    setMenuState("closed");
    triggerButton.current?.focus();
  }, []);

  const closeMenu = useCallback(() => {
    if (menuState !== "open") {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finalizeClose();
      return;
    }

    setMenuState("closing");
  }, [finalizeClose, menuState]);

  function openMenu() {
    if (!dialog.current) {
      return;
    }

    if (!dialog.current.open) {
      dialog.current.showModal();
    }

    setMenuState("open");
    closeButton.current?.focus();
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    closeMenu();
  }

  function handleAnimationEnd(event: AnimationEvent<HTMLDialogElement>) {
    if (event.target === dialog.current && menuState === "closing") {
      finalizeClose();
    }
  }

  function containMenuFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") {
      return;
    }

    const controls = event.currentTarget.querySelectorAll<HTMLElement>(
      "a[href], button:not([disabled])",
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

  useEffect(() => {
    if (menuState !== "closing") {
      return;
    }

    const timeoutId = window.setTimeout(finalizeClose, 360);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [finalizeClose, menuState]);

  useEffect(() => {
    if (menuState === "closed") {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const desktop = window.matchMedia("(min-width: 860px)");

    function closeOnDesktop() {
      if (desktop.matches) {
        finalizeClose();
      }
    }

    desktop.addEventListener("change", closeOnDesktop);

    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [finalizeClose, menuState]);

  const isMenuExpanded = menuState === "open";

  return (
    <>
      <button
        ref={triggerButton}
        className={styles.menuButton}
        type="button"
        aria-label="Open navigation"
        aria-expanded={isMenuExpanded}
        aria-controls="mobile-navigation"
        onClick={openMenu}
      >
        <span />
        <span />
      </button>

      <dialog
        id="mobile-navigation"
        ref={dialog}
        className={styles.mobileMenu}
        data-state={menuState}
        aria-label="Main navigation"
        onCancel={handleCancel}
        onAnimationEnd={handleAnimationEnd}
        onClose={() => setMenuState("closed")}
        onKeyDown={containMenuFocus}
      >
        <div className={styles.menuHeader}>
          {isHome ? (
            <a
              className={styles.brand}
              href="#main-content"
              aria-label="Oddstate home"
              onClick={closeMenu}
            >
              <OddstateLogo className={styles.mark} />
              <span>oddstate</span>
            </a>
          ) : (
            <Link
              className={styles.brand}
              href="/"
              aria-label="Oddstate home"
              onClick={closeMenu}
            >
              <OddstateLogo className={styles.mark} />
              <span>oddstate</span>
            </Link>
          )}
          <button
            ref={closeButton}
            className={styles.closeButton}
            type="button"
            onClick={closeMenu}
            aria-label="Close navigation"
          >
            <OddCloseIcon />
          </button>
        </div>

        <nav className={styles.mobileLinks} aria-label="Mobile navigation">
          {navigationLinks.map(({ id, title, href, external }, index) => (
            <Link
              key={id}
              href={href}
              data-nav={id}
              aria-current={activeRoute === id ? "page" : undefined}
              onClick={closeMenu}
              style={{ ["--item-index" as string]: index }}
            >
              <span className={styles.mobileLinkLabel}>{title}</span>
              {external ? <ExternalShiftIcon /> : <FaultStepIcon />}
            </Link>
          ))}
        </nav>

        <div className={styles.menuGithubRow}>
          <GitHubStarButton onNavigate={closeMenu} />
        </div>

        <div className={styles.menuFoot}>
          <svg
            className={styles.menuFault}
            viewBox="0 0 112 30"
            fill="none"
            aria-hidden="true"
          >
            <rect x="0" y="6" width="8" height="16" fill="#B7E9E1" />
            <rect x="13" y="6" width="8" height="16" fill="#B7E9E1" />
            <rect x="26" y="6" width="8" height="16" fill="#B7E9E1" />
            <rect x="39" y="12" width="8" height="16" fill="#FF9FD2" />
            <rect
              x="52.75"
              y="12.75"
              width="6.5"
              height="14.5"
              stroke="#1C1C1C"
              strokeOpacity="0.55"
              strokeWidth="1.2"
              strokeDasharray="2 2"
            />
            <rect x="65" y="12" width="8" height="16" fill="#FF9FD2" />
            <rect x="78" y="6" width="8" height="16" fill="#E9E9EF" />
            <rect x="91" y="2" width="8" height="20" fill="#4145F5" />
            <rect x="104" y="6" width="8" height="16" fill="#E9E9EF" />
            <path d="M56 12V1h39v1" stroke="#4145F5" strokeWidth="1.2" />
          </svg>
          <p>Verified edge cases and reusable test fixtures.</p>
        </div>
      </dialog>
    </>
  );
}

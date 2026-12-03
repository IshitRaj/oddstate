import Link from "next/link";
import { OddstateLogo } from "@/components/oddstate-logo";
import { GitHubStarButton } from "./github-star-button";
import { MobileNavigation } from "./mobile-navigation";
import { navigationLinks } from "./navigation-links";
import styles from "./navigation.module.css";

export type ActiveRoute = "home" | "explore" | "tools" | "guides" | "none";

export function Navigation({
  activeRoute = "home",
}: {
  activeRoute?: ActiveRoute;
} = {}) {
  const isHome = activeRoute === "home";

  return (
    <>
      <a className={styles.skipLink} href="#main-content">
        Skip to content
      </a>
      <header className={styles.header}>
        <div className={styles.headerGrid}>
          <div className={styles.brandCell}>
            {isHome ? (
              <a
                className={styles.brand}
                href="#main-content"
                aria-label="Oddstate home"
              >
                <OddstateLogo className={styles.mark} />
                <span>oddstate</span>
              </a>
            ) : (
              <Link
                className={styles.brand}
                href="/"
                aria-label="Oddstate home"
              >
                <OddstateLogo className={styles.mark} />
                <span>oddstate</span>
              </Link>
            )}
          </div>
          <nav className={styles.desktopNav} aria-label="Main navigation">
            <div className={styles.primaryLinks}>
              {navigationLinks.map(({ id, title, href }) => (
                <Link
                  key={id}
                  href={href}
                  aria-current={activeRoute === id ? "page" : undefined}
                >
                  {title}
                </Link>
              ))}
            </div>
            <GitHubStarButton />
          </nav>
          <div className={styles.mobileControls}>
            <GitHubStarButton compact />
            <MobileNavigation activeRoute={activeRoute} />
          </div>
        </div>
      </header>
    </>
  );
}

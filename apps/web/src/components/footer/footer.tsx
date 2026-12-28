import Link from "next/link";
import { ExternalShiftIcon, OddGitHubIcon } from "@/components/oddstate-icons";
import { OddstateLogo } from "@/components/oddstate-logo";
import type { FooterData } from "./footer-data";
import styles from "./footer.module.css";

/** Vertical stepped fault-up glyph echoing Oddstate's stepped arrow grammar. */
function StepUpIcon({ className }: { className?: string | undefined }) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M5 13.5v-4h4.5V2.75" />
      <path d="M6.5 5.5 9.5 2.5l3 3" />
    </svg>
  );
}

export function Footer({
  data,
  brandHref = "#main-content",
}: {
  data: FooterData;
  brandHref?: string;
}) {
  const isRouteBrandHref = brandHref.startsWith("/");

  return (
    <footer className={styles.footer} aria-label="Site footer">
      <div
        className={styles.pixelField}
        data-reveal-item=""
        aria-hidden="true"
      />

      <div className={styles.inner}>
        {/* Mirrored stepped datum seam closing the architectural frame opened in the Hero */}
        <div className={styles.seam} data-reveal-item="" aria-hidden="true">
          <span className={styles.seamLow} />
          <span className={styles.seamStep} />
          <span className={styles.seamHigh} />
        </div>

        <div className={styles.mainBand}>
          <div className={styles.identityColumn} data-reveal-item="">
            {isRouteBrandHref ? (
              <Link
                className={styles.brand}
                href={brandHref}
                aria-label="Oddstate home"
              >
                <OddstateLogo className={styles.mark} />
                <span>oddstate</span>
              </Link>
            ) : (
              <a
                className={styles.brand}
                href={brandHref}
                aria-label="Oddstate, back to top"
              >
                <OddstateLogo className={styles.mark} />
                <span>oddstate</span>
              </a>
            )}
          </div>

          <nav className={styles.indexColumn} aria-label="Footer navigation">
            {data.groups.map((group, index) => (
              <div
                key={group.id}
                className={styles.indexRow}
                data-reveal-item=""
                style={{ ["--row-order" as string]: index }}
              >
                <span className={styles.rowLabel}>{group.label}</span>
                <ul className={styles.linkList}>
                  {group.links.map((link) => {
                    const linkClassName = link.external
                      ? `${styles.link} ${styles.externalLink}`
                      : `${styles.link} ${styles.internalLink}`;
                    const linkContent = (
                      <>
                        {link.icon === "github" ? (
                          <OddGitHubIcon className={styles.githubIcon} />
                        ) : null}
                        <span>{link.label}</span>
                        {link.external ? (
                          <ExternalShiftIcon className={styles.escapeIcon} />
                        ) : null}
                      </>
                    );

                    return (
                      <li key={link.label} className={styles.linkItem}>
                        {!link.external && link.href.startsWith("/") ? (
                          <Link className={linkClassName} href={link.href}>
                            {linkContent}
                          </Link>
                        ) : (
                          <a className={linkClassName} href={link.href}>
                            {linkContent}
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className={styles.bottomBar} data-reveal-item="">
          <div className={styles.colophon}>
            <span className={styles.paletteRegister} aria-hidden="true">
              <span className={styles.chipGlacier} />
              <span className={styles.chipBubblegum} />
              <span className={styles.chipIris} />
            </span>
            <span className={styles.colophonText}>
              {data.totalCases} cases, {data.domainCount} domains
            </span>
          </div>

          <a className={styles.topLink} href="#main-content">
            <span>Back to top</span>
            <StepUpIcon className={styles.topIcon} />
          </a>
        </div>
      </div>
    </footer>
  );
}

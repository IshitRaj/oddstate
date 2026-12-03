import { Fragment } from "react";
import { ExternalShiftIcon } from "@/components/oddstate-icons";
import { primarySourceSites } from "./narrative-bridge-data";
import type { PrimarySourceSite, SourceAccent } from "./narrative-bridge-data";
import styles from "./narrative-bridge.module.css";

/** Minimal Oddstate mark: expected hairline square, tilted grained Glacier square, and Electric Iris dot. */
function OddStateMarkVisual() {
  return (
    <div className={styles.markWrap} data-reveal-item="" aria-hidden="true">
      <svg
        className={styles.markSvg}
        width="78"
        height="74"
        viewBox="0 0 78 74"
        fill="none"
      >
        <defs>
          <filter
            id="bridge-mark-grain"
            x="0"
            y="0"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.88"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <clipPath id="bridge-odd-square-clip">
            <rect x="18" y="22" width="38" height="38" />
          </clipPath>
        </defs>

        {/* Expected axis-aligned square outline */}
        <rect
          className={styles.markBase}
          x="18"
          y="22"
          width="38"
          height="38"
          stroke="#1C1C1C"
          strokeOpacity="0.2"
          strokeWidth="1.2"
        />

        {/* Same square tilted 13.2 degrees off-axis in grained Glacier, echoing Oddstate's logo */}
        <g className={styles.markTiltedReveal}>
          <g className={styles.markTiltedHover}>
            <rect x="18" y="22" width="38" height="38" fill="#B7E9E1" />
            <rect
              x="18"
              y="22"
              width="38"
              height="38"
              filter="url(#bridge-mark-grain)"
              clipPath="url(#bridge-odd-square-clip)"
              opacity="0.085"
              className={styles.grainMultiply}
            />
          </g>
        </g>

        {/* Electric Iris curiosity dot */}
        <g className={styles.markDotReveal}>
          <circle
            className={styles.markDot}
            cx="70"
            cy="14"
            r="4"
            fill="#4145F5"
          />
        </g>
      </svg>
    </div>
  );
}

/** Tiny 13.2-degree tilted square + curiosity dot echoing Oddstate's brand mark between sources. */
function OddLogoDivider({ accent }: { accent: SourceAccent }) {
  return (
    <span className={styles.oddDivider} data-accent={accent} aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect
          className={styles.oddSquare}
          x="4.4"
          y="6.4"
          width="6.4"
          height="6.4"
          transform="rotate(13.2 7.6 9.6)"
        />
        <circle className={styles.oddDot} cx="13.4" cy="4.8" r="1.5" />
      </svg>
    </span>
  );
}

function SourceLink({
  site,
  duplicate,
}: {
  site: PrimarySourceSite;
  duplicate: boolean;
}) {
  // Both loops stay clickable for pointer users; duplicate links stay out of tab order for keyboard/SR users.
  return (
    <a
      className={styles.sourceLink}
      href={site.href}
      tabIndex={duplicate ? -1 : undefined}
      aria-hidden={duplicate ? true : undefined}
      aria-label={duplicate ? undefined : `${site.name} official documentation`}
    >
      <span className={styles.sourceName}>{site.name}</span>
      <ExternalShiftIcon className={styles.sourceEscape} />
    </a>
  );
}

export function NarrativeBridge() {
  return (
    <section
      id="why-oddstate"
      className={styles.section}
      aria-label="Why Oddstate exists"
    >
      <div className={styles.inner}>
        <div className={styles.statementRow}>
          <div className={styles.statementGroup} data-reveal-item="">
            <p className={styles.statement}>
              <span className={styles.lineMask}>
                <span className={`${styles.line} ${styles.lineMuted}`}>
                  Every layer of software hides
                </span>
              </span>
              <span className={styles.lineMask}>
                <span className={`${styles.line} ${styles.lineMiddle}`}>
                  <span className={styles.lineMuted}>moments where </span>
                  <span className={styles.wordFocus}>assumptions</span>{" "}
                  <span className={styles.breakCluster}>
                    <span className={styles.breakWord}>
                      <span className={styles.breakPlate} aria-hidden="true" />
                      <span className={styles.breakInk}>break</span>
                    </span>
                    <span className={styles.wordFocus}>.</span>
                  </span>
                </span>
              </span>
              <span className={styles.lineMask}>
                <span className={`${styles.line} ${styles.lineTurn}`}>
                  Oddstate brings them into the open.
                </span>
              </span>
            </p>
          </div>

          <OddStateMarkVisual />
        </div>

        {/* Clean cardless strip of cited primary sources anchored by a minimal label and Oddstate brackets */}
        <div
          className={styles.sourceStrip}
          data-reveal-item=""
          role="region"
          aria-label="Primary technical standards and sources cited by Oddstate"
        >
          <span className={styles.stripLabel}>Primary sources</span>

          <div className={styles.stripAperture}>
            <span
              className={`${styles.apertureBracket} ${styles.apertureLeft}`}
              aria-hidden="true"
            />

            <div className={styles.stripViewport}>
              <div className={styles.stripTrack}>
                <div className={styles.stripGroup}>
                  {primarySourceSites.map((site) => (
                    <Fragment key={`src-${site.id}`}>
                      <SourceLink site={site} duplicate={false} />
                      <OddLogoDivider accent={site.accent} />
                    </Fragment>
                  ))}
                </div>
                <div
                  className={`${styles.stripGroup} ${styles.stripDuplicate}`}
                  aria-hidden="true"
                >
                  {primarySourceSites.map((site) => (
                    <Fragment key={`dup-${site.id}`}>
                      <SourceLink site={site} duplicate={true} />
                      <OddLogoDivider accent={site.accent} />
                    </Fragment>
                  ))}
                </div>
              </div>
            </div>

            <span
              className={`${styles.apertureBracket} ${styles.apertureRight}`}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

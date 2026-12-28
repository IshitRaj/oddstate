import { getCase } from "@oddstate/core";
import Link from "next/link";
import { FaultStepIcon } from "@/components/oddstate-icons";
import { RegistrationFrame, SteppedDatumRule } from "./fault-field-art";
import type { HeroFaultSpecimen } from "./hero-data";
import { HeroFaultSculpture } from "./hero-fault-sculpture";
import { HeroSearchTrigger } from "./hero-search-trigger";
import styles from "./hero.module.css";

const featuredCases = [
  "lord-howe-dst-gap",
  "utf8-split-sequence",
  "json-integer-precision",
  "unicode-normalized-keys",
  "sqlite-not-in-null",
  "fetch-http-error",
].map((id) => {
  const entry = getCase(id);
  if (!entry) {
    throw new Error(`Missing featured case ${id}`);
  }
  return { id, title: entry.title };
});

export function Hero({ specimen }: { specimen: HeroFaultSpecimen }) {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.heroCanvas}>
        <RegistrationFrame />

        <div className={styles.headlineStage}>
          <h1 id="hero-title" className={styles.title}>
            <span className={`${styles.titleRow} ${styles.titleRowLead}`}>
              <span className={styles.phraseMask}>
                <span className={`${styles.phraseRise} ${styles.riseLead}`}>
                  There&rsquo;s more
                </span>
              </span>
              <br className={styles.mobileBreak} />
              <span className={styles.desktopSpace}> </span>
              <span className={styles.phraseMask}>
                <span className={`${styles.phraseRise} ${styles.riseMiddle}`}>
                  to code
                </span>
              </span>
            </span>{" "}
            <span className={`${styles.titleRow} ${styles.titleRowReturn}`}>
              <span className={`${styles.phraseMask} ${styles.titleConnector}`}>
                <span
                  className={`${styles.phraseRise} ${styles.riseConnector}`}
                >
                  than
                </span>
              </span>
              <br className={styles.mobileBreak} />
              <span className={styles.desktopSpace}> </span>
              <span className={`${styles.phraseMask} ${styles.phraseMaskEnd}`}>
                <span className={`${styles.phraseRise} ${styles.riseEnd}`}>
                  <span className={styles.titleWhisper}>what you </span>
                  <span className={styles.faultWord}>
                    <span className={styles.faultWordBase}>expect</span>
                    <span className={styles.faultWordTop} aria-hidden="true">
                      expect
                    </span>
                    <span className={styles.faultWordBottom} aria-hidden="true">
                      expect
                    </span>
                  </span>
                  <span className={styles.titlePeriod}>.</span>
                </span>
              </span>
            </span>
          </h1>
        </div>

        <SteppedDatumRule />

        <div className={styles.lowerRow}>
          <div className={styles.editorialFoot}>
            <p className={styles.description}>
              Learn why software edge cases happen. Run the examples and reuse
              the test fixtures.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primaryAction} href="/explore">
                <span>Explore cases</span>
                <FaultStepIcon className={styles.actionGlyph} />
              </Link>
              <HeroSearchTrigger featuredCases={featuredCases} />
            </div>
          </div>

          <HeroFaultSculpture specimen={specimen} />
        </div>
      </div>
    </section>
  );
}

import type { FixtureTransferSpecimen } from "./fixture-transfer-data";
import { FixtureUsageSwitcher } from "./fixture-usage-switcher";
import type { UsageInterfaceEntry } from "./fixture-usage-switcher";
import styles from "./fixture-transfer.module.css";

function FixturesEmblem({ className }: { className?: string | undefined }) {
  return (
    <svg
      className={className}
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      {/* Offset backing sheet suggesting reusable layered files */}
      <path
        d="M11 6.5h15.5l4 4V26"
        stroke="#1C1C1C"
        strokeWidth="1.35"
        strokeLinecap="square"
        strokeLinejoin="miter"
        opacity="0.35"
      />
      {/* Solid Glacier die-cut fixture sheet */}
      <path d="M6.5 10.5H21l4.5 4.5v15H6.5v-19.5Z" fill="#B7E9E1" />
      <path
        d="M6.5 10.5H21l4.5 4.5v15H6.5v-19.5Z"
        stroke="#1C1C1C"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M21 10.5V15h4.5"
        stroke="#1C1C1C"
        strokeWidth="1.4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Crisp structured payload ticks */}
      <path
        d="M11 19.5h8.5M11 23.5h5.5"
        stroke="#1C1C1C"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <circle cx="11.8" cy="14.6" r="1.25" fill="#1C1C1C" />
    </svg>
  );
}

function CliEmblem({ className }: { className?: string | undefined }) {
  return (
    <svg
      className={className}
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      {/* Solid Bubblegum command field inside open Oddstate brackets */}
      <rect x="8.5" y="9" width="19" height="18" rx="2" fill="#FF9FD2" />
      <path
        d="M10 6.5H5.5v23H10"
        stroke="#1C1C1C"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      <path
        d="M26 6.5h4.5v23H26"
        stroke="#1C1C1C"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      <path
        d="m13 14.5 4 3.5-4 3.5"
        stroke="#1C1C1C"
        strokeWidth="1.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M19.5 21.5h4.5"
        stroke="#1C1C1C"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
    </svg>
  );
}

function CoreEmblem({ className }: { className?: string | undefined }) {
  return (
    <svg
      className={className}
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      {/* Interlocking modular library blocks anchored by solid Electric Iris */}
      <rect
        x="6.5"
        y="6.5"
        width="12"
        height="12"
        rx="1.5"
        stroke="#1C1C1C"
        strokeWidth="1.5"
      />
      <rect
        x="6.5"
        y="21.5"
        width="8"
        height="8"
        rx="1.2"
        stroke="#1C1C1C"
        strokeWidth="1.4"
        opacity="0.45"
      />
      <rect
        x="21.5"
        y="6.5"
        width="8"
        height="8"
        rx="1.2"
        stroke="#1C1C1C"
        strokeWidth="1.4"
        opacity="0.45"
      />
      <rect
        x="17.5"
        y="17.5"
        width="12.5"
        height="12.5"
        rx="1.8"
        fill="#4145F5"
      />
      <rect x="21.75" y="21.75" width="4" height="4" fill="#FFFFFF" />
    </svg>
  );
}

export function FixtureTransfer({
  specimen,
}: {
  specimen: FixtureTransferSpecimen;
}) {
  const entries: readonly [
    UsageInterfaceEntry,
    UsageInterfaceEntry,
    UsageInterfaceEntry,
  ] = [
    {
      id: "fixtures",
      title: "Fixtures",
      description: "Exact JSON, text and binary files from the corpus.",
      prefix: specimen.fixtureFile,
      snippet: specimen.sampleJsonSnippet,
      copyValue: specimen.sampleJsonSnippet,
      linkLabel: "Browse fixtures",
      linkHref: specimen.fixturesUrl,
      accent: "glacier",
      icon: <FixturesEmblem className={styles.trackEmblem} />,
    },
    {
      id: "cli",
      title: "CLI",
      description:
        "Search cases, inspect evidence and export fixtures locally.",
      prefix: "$",
      snippet: specimen.cliCommand,
      copyValue: specimen.cliCommand,
      linkLabel: "CLI reference",
      linkHref: specimen.cliDocsUrl,
      accent: "bubblegum",
      icon: <CliEmblem className={styles.trackEmblem} />,
    },
    {
      id: "core",
      title: "Core library",
      description: "Synchronous typed access to cases and fixtures in code.",
      prefix: "ts",
      snippet: specimen.coreCall,
      copyValue: specimen.coreCall,
      linkLabel: "Core API",
      linkHref: specimen.coreDocsUrl,
      accent: "iris",
      icon: <CoreEmblem className={styles.trackEmblem} />,
    },
  ];

  return (
    <section
      id="practical-tests"
      className={styles.section}
      aria-labelledby="usage-title"
    >
      <div className={styles.inner}>
        <header className={styles.header} data-reveal-item="">
          <h2 id="usage-title" className={styles.heading}>
            <span className={styles.headingMask}>
              <span className={styles.headingLead}>Turn discoveries</span>
            </span>
            <span className={styles.headingMask}>
              <span className={styles.headingTurn}>
                into your own{" "}
                <span className={styles.headingCodeWord}>
                  tests
                  <span className={styles.headingCodeRule} aria-hidden="true" />
                </span>
                .
              </span>
            </span>
          </h2>
          <p className={styles.summary}>
            Bring any case&rsquo;s exact inputs into your test suite before
            production finds it.
          </p>
        </header>

        <FixtureUsageSwitcher entries={entries} />
      </div>
    </section>
  );
}

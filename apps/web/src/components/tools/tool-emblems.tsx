interface EmblemProps {
  className?: string | undefined;
}

function FixturesMark({ className }: EmblemProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M11 6.5h15.5l4 4V26"
        stroke="#1C1C1C"
        strokeWidth="1.35"
        opacity="0.35"
      />
      <path d="M6.5 10.5H21l4.5 4.5v15H6.5v-19.5Z" fill="#B7E9E1" />
      <path
        d="M6.5 10.5H21l4.5 4.5v15H6.5v-19.5Z"
        stroke="#1C1C1C"
        strokeWidth="1.5"
      />
      <path d="M21 10.5V15h4.5" stroke="#1C1C1C" strokeWidth="1.4" />
      <path d="M11 19.5h8.5M11 23.5h5.5" stroke="#1C1C1C" strokeWidth="1.5" />
    </svg>
  );
}

function CliMark({ className }: EmblemProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <rect x="8.5" y="9" width="19" height="18" rx="2" fill="#FF9FD2" />
      <path
        d="M10 6.5H5.5v23H10M26 6.5h4.5v23H26"
        stroke="#1C1C1C"
        strokeWidth="1.6"
      />
      <path
        d="m13 14.5 4 3.5-4 3.5M19.5 21.5h4.5"
        stroke="#1C1C1C"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function CoreMark({ className }: EmblemProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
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

function SkillMark({ className }: EmblemProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="5.5"
        y="7.5"
        width="25"
        height="21"
        rx="2"
        stroke="#1C1C1C"
        strokeWidth="1.5"
      />
      <rect x="9.5" y="11.5" width="8" height="8" fill="#4145F5" />
      <rect x="19.5" y="11.5" width="7" height="3.5" fill="#B7E9E1" />
      <rect x="19.5" y="17" width="7" height="7" fill="#FF9FD2" />
      <path d="M9.5 23h7" stroke="#1C1C1C" strokeWidth="1.5" />
    </svg>
  );
}

export type ToolKind = "fixtures" | "cli" | "core" | "skill";

/** Bespoke 36x36 emblem for each Oddstate tool. */
export function ToolEmblem({
  kind,
  className,
}: {
  kind: ToolKind;
  className?: string | undefined;
}) {
  switch (kind) {
    case "fixtures": {
      return <FixturesMark className={className} />;
    }
    case "cli": {
      return <CliMark className={className} />;
    }
    case "core": {
      return <CoreMark className={className} />;
    }
    case "skill": {
      return <SkillMark className={className} />;
    }
  }
}

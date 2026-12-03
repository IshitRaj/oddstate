import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { getCase } from "@oddstate/core";
import { parseCaseMarkdown } from "./markdown";
import type { MarkdownSection } from "./markdown";
import { casePath } from "./routes";

export type InlineSegment =
  | { type: "text"; value: string }
  | { type: "code"; value: string }
  | {
      type: "highlight";
      value: string;
      tone?: "glacier" | "bubblegum" | "iris";
    }
  | { type: "caseLink"; caseId: string; label: string }
  | {
      type: "glyph";
      kind: "clock" | "bytes" | "null" | "brackets" | "spark" | "terminal";
    };

export interface GuideSection {
  id: string;
  heading: string;
  paragraphs: InlineSegment[][];
}

export interface GuideArticle {
  slug: string;
  title: string;
  summary: string;
  accent: "iris" | "glacier" | "bubblegum";
  readingMinutes: number;
  sections: GuideSection[];
  markdownSections?: MarkdownSection[];
}

function readCanonicalContentStandard(): MarkdownSection[] {
  const candidates = [
    path.resolve(process.cwd(), "../../docs/content-standard.md"),
    path.resolve(process.cwd(), "docs/content-standard.md"),
  ];
  const found = candidates.find((candidate) => existsSync(candidate));

  if (!found) {
    throw new Error("Could not locate canonical docs/content-standard.md.");
  }

  const raw = readFileSync(found, "utf8");
  return parseCaseMarkdown(raw).sections;
}

const guidesList: readonly GuideArticle[] = [
  {
    slug: "testing-edge-cases",
    title: "Turning edge cases into regression tests",
    summary:
      "How to pick small inputs, keep raw bytes intact, and write tests around what your app actually needs.",
    accent: "glacier",
    readingMinutes: 4,
    sections: [
      {
        id: "start-small",
        heading: "Start with the smallest surprising input",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "A good edge-case test rarely needs a full production payload. ",
            },
            {
              type: "caseLink",
              caseId: "emoji-grapheme-length",
              label: "One joined emoji",
            },
            { type: "text", value: ", a " },
            { type: "glyph", kind: "bytes" },
            {
              type: "caseLink",
              caseId: "utf8-split-sequence",
              label: "7-byte UTF-8 character split across two buffers",
            },
            { type: "text", value: ", or " },
            {
              type: "caseLink",
              caseId: "json-integer-precision",
              label: "a single 16-digit integer above the safe limit",
            },
            {
              type: "text",
              value: " is enough to expose a broken assumption right away.",
            },
          ],
          [
            {
              type: "text",
              value:
                "When that test fails months later, a tiny input makes the reason obvious without forcing anyone to wade through unrelated setup.",
            },
          ],
        ],
      },
      {
        id: "preserve-bytes",
        heading: "Keep original bytes and line endings intact",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Formatters, editors, and Git line-ending settings can quietly clean up the exact quirk your test was meant to catch. ",
            },
            {
              type: "caseLink",
              caseId: "utf8-bom-textdecoder",
              label: "A leading UTF-8 byte order mark",
            },
            { type: "text", value: ", " },
            {
              type: "caseLink",
              caseId: "csv-quoted-newline",
              label: "a quoted newline inside a CSV cell",
            },
            {
              type: "text",
              value: ", or trailing whitespace has to stay ",
            },
            {
              type: "highlight",
              value: "byte-for-byte intact",
              tone: "bubblegum",
            },
            { type: "text", value: "." },
          ],
          [
            {
              type: "text",
              value: "In Oddstate, binary fixtures live as ",
            },
            { type: "code", value: ".bin" },
            {
              type: "text",
              value:
                " files and fixture folders are excluded from Prettier and Git text conversion. When bringing a fixture into your own repo, download the raw file directly or export it with ",
            },
            { type: "code", value: "oddstate fixture --output" },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        id: "test-your-policy",
        heading: "Test your app's policy, not just the platform",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Most surprising runtime behaviour is not a bug. It is simply a spec rule that works differently from everyday intuition. ",
            },
            {
              type: "caseLink",
              caseId: "fetch-http-error",
              label: "fetch() resolving on HTTP 404",
            },
            { type: "text", value: " and " },
            {
              type: "caseLink",
              caseId: "lord-howe-dst-gap",
              label: "Lord Howe's 30-minute daylight-saving jump",
            },
            {
              type: "text",
              value: " both follow their specifications.",
            },
          ],
          [
            {
              type: "text",
              value: "Assert the ",
            },
            {
              type: "highlight",
              value: "behaviour your own product chooses",
              tone: "glacier",
            },
            {
              type: "text",
              value:
                ": whether to reject a missing clock time, treat a 404 as an empty state, or pass large IDs as strings.",
            },
          ],
        ],
      },
    ],
  },
  {
    slug: "dates-and-time-zones",
    title: "Calendar values, instants and clock shifts",
    summary:
      "Why date-only strings, daylight-saving shifts, repeated hours, and mixed offsets trip up everyday date code.",
    accent: "bubblegum",
    readingMinutes: 5,
    sections: [
      {
        id: "date-only-strings",
        heading: "A date without a time is not local midnight",
        paragraphs: [
          [
            {
              type: "text",
              value: "In JavaScript, ",
            },
            {
              type: "caseLink",
              caseId: "date-only-utc",
              label:
                "a date-only string like 2026-07-01 parses as UTC midnight",
            },
            { type: "glyph", kind: "clock" },
            {
              type: "text",
              value: ", while ",
            },
            { type: "code", value: "2026-07-01T00:00:00" },
            {
              type: "text",
              value:
                " parses as local midnight. In zones west of UTC, formatting that date-only value locally can show the previous day. Month changes carry similar traps: ",
            },
            {
              type: "caseLink",
              caseId: "date-set-utc-month-overflow",
              label:
                "calling setUTCMonth() on 31 January skips February altogether",
            },
            { type: "text", value: "." },
          ],
          [
            {
              type: "text",
              value:
                "Keep plain calendar dates separate from UTC timestamps whenever a value represents a birthday, due date, or holiday.",
            },
          ],
        ],
      },
      {
        id: "dst-gaps-and-repeats",
        heading: "Local clocks skip forward and repeat",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "During daylight-saving changes, some local times never happen and others happen twice. Not every shift is one hour: ",
            },
            {
              type: "caseLink",
              caseId: "lord-howe-dst-gap",
              label: "Australia/Lord_Howe moves forward by 30 minutes",
            },
            {
              type: "text",
              value: ", pushing 02:15 to 02:45. In autumn, ",
            },
            {
              type: "caseLink",
              caseId: "dst-repeated-local-time",
              label: "the same wall-clock hour occurs twice",
            },
            { type: "text", value: "." },
          ],
          [
            {
              type: "text",
              value: "For the same reason, ",
            },
            {
              type: "caseLink",
              caseId: "calendar-day-across-dst",
              label:
                "adding 24 hours across a clock change shifts tomorrow's local hour",
            },
            {
              type: "text",
              value:
                ". Use calendar arithmetic for daily reminders, and elapsed milliseconds only when you genuinely mean 24 hours later.",
            },
          ],
        ],
      },
      {
        id: "sorting-and-calendars",
        heading: "Sorting strings and formatting locales",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Timestamp strings sort in time order only when they share the same offset. ",
            },
            {
              type: "caseLink",
              caseId: "rfc3339-sort-different-offsets",
              label:
                "Two RFC 3339 strings with different offsets can sort backwards",
            },
            {
              type: "text",
              value:
                " under plain string comparison. Formatting has locale surprises too: ",
            },
            {
              type: "caseLink",
              caseId: "intl-default-calendar-changes-year",
              label:
                "a locale's default calendar can change the formatted year",
            },
            { type: "text", value: ", and " },
            {
              type: "caseLink",
              caseId: "intl-hour-cycle-midnight",
              label:
                "hour cycles can display midnight as 24:00 instead of 00:00",
            },
            { type: "text", value: "." },
          ],
        ],
      },
    ],
  },
  {
    slug: "text-bytes-and-unicode",
    title: "Bytes, code points and visible characters",
    summary:
      "Why string length, UTF-8 byte counts, visually identical words, and locale casing rarely agree.",
    accent: "iris",
    readingMinutes: 5,
    sections: [
      {
        id: "measuring-length",
        heading: "One character, three different lengths",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "What looks like one character on screen can have very different sizes under the hood. In JavaScript, ",
            },
            {
              type: "caseLink",
              caseId: "emoji-grapheme-length",
              label: "a single joined emoji has a .length of 7",
            },
            {
              type: "text",
              value:
                " because string length counts UTF-16 code units rather than visible grapheme clusters. When writing to storage or the network, ",
            },
            { type: "glyph", kind: "bytes" },
            {
              type: "caseLink",
              caseId: "utf8-byte-length",
              label: "UTF-8 byte length differs again",
            },
            { type: "text", value: "." },
          ],
          [
            {
              type: "text",
              value:
                "Use grapheme clusters when trimming UI labels, and UTF-8 bytes when checking wire or column limits. Keep the two separate.",
            },
          ],
        ],
      },
      {
        id: "streaming-and-boms",
        heading: "Chunk boundaries and leading BOMs",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Network streams do not split cleanly on character boundaries. ",
            },
            {
              type: "caseLink",
              caseId: "utf8-split-sequence",
              label:
                "Decoding UTF-8 chunks separately inserts replacement characters",
            },
            {
              type: "text",
              value: "; reuse one ",
            },
            { type: "code", value: "TextDecoder" },
            { type: "text", value: " with " },
            { type: "code", value: "{ stream: true }" },
            {
              type: "text",
              value: " and flush it at the end. Watch the other edge too: ",
            },
            {
              type: "caseLink",
              caseId: "utf8-bom-textdecoder",
              label: "TextDecoder strips a leading BOM by default",
            },
            { type: "text", value: ", and " },
            {
              type: "caseLink",
              caseId: "textencoder-encodeinto-partial-scalar",
              label:
                "encodeInto() stops before writing a partial multi-byte character",
            },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        id: "matching-and-casing",
        heading: "Normalisation, casing and whitespace",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Two strings that look identical (like composed and decomposed ",
            },
            { type: "highlight", value: "café", tone: "bubblegum" },
            { type: "text", value: ") " },
            {
              type: "caseLink",
              caseId: "unicode-normalized-keys",
              label: "can miss each other in a Map lookup",
            },
            {
              type: "text",
              value: " unless normalised to one form first. Likewise, ",
            },
            {
              type: "caseLink",
              caseId: "turkish-locale-lowercase",
              label: "Turkish locale lowercasing turns I into dotless ı",
            },
            { type: "text", value: ", and " },
            {
              type: "caseLink",
              caseId: "trim-versus-unicode-white-space",
              label:
                "JavaScript's trim() does not remove every invisible Unicode space",
            },
            { type: "text", value: "." },
          ],
        ],
      },
    ],
  },
  {
    slug: "boundaries-and-formats",
    title: "Parsers, SQL nulls and platform boundaries",
    summary:
      "How data shifts silently when it crosses JSON, CSV, SQLite, Fetch, URLs, and open file handles.",
    accent: "iris",
    readingMinutes: 5,
    sections: [
      {
        id: "json-and-csv",
        heading: "JSON and CSV boundaries",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Serialising and parsing rarely round-trip every value cleanly. ",
            },
            {
              type: "caseLink",
              caseId: "json-integer-precision",
              label: "JSON.parse() silently rounds large integer IDs",
            },
            { type: "text", value: ", " },
            {
              type: "caseLink",
              caseId: "json-stringify-undefined",
              label:
                "JSON.stringify() drops undefined object keys while turning array slots into null",
            },
            { type: "text", value: ", and " },
            {
              type: "caseLink",
              caseId: "json-duplicate-keys",
              label: "duplicate JSON keys depend on parser policy",
            },
            { type: "text", value: ". In CSV, " },
            {
              type: "caseLink",
              caseId: "csv-quoted-newline",
              label: "one quoted field can span multiple lines",
            },
            {
              type: "text",
              value: ", so naive line splitting breaks records in half.",
            },
          ],
        ],
      },
      {
        id: "sqlite-nulls",
        heading: "SQLite nulls and connection defaults",
        paragraphs: [
          [
            { type: "text", value: "In SQL, " },
            { type: "code", value: "NULL" },
            { type: "glyph", kind: "null" },
            { type: "text", value: " means " },
            { type: "highlight", value: "unknown, not empty", tone: "glacier" },
            { type: "text", value: ". " },
            {
              type: "caseLink",
              caseId: "sqlite-not-in-null",
              label:
                "One NULL inside a NOT IN subquery can hide every unmatched row",
            },
            { type: "text", value: ". Meanwhile, " },
            {
              type: "caseLink",
              caseId: "sqlite-unique-allows-multiple-nulls",
              label: "UNIQUE allows multiple NULLs",
            },
            { type: "text", value: ", " },
            {
              type: "caseLink",
              caseId: "sqlite-sum-empty-is-null",
              label: "SUM() over zero rows returns NULL instead of 0",
            },
            { type: "text", value: ", and " },
            {
              type: "caseLink",
              caseId: "sqlite-foreign-keys-per-connection",
              label:
                "SQLite foreign keys stay off until enabled on each connection",
            },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        id: "web-and-files",
        heading: "Web APIs and open file handles",
        paragraphs: [
          [
            { type: "text", value: "Web platform APIs can surprise you too: " },
            {
              type: "caseLink",
              caseId: "fetch-http-error",
              label: "fetch() resolves on HTTP 404",
            },
            { type: "text", value: ", " },
            {
              type: "caseLink",
              caseId: "relative-url-trailing-slash",
              label: "a missing trailing slash changes relative URL resolution",
            },
            { type: "text", value: ", and " },
            {
              type: "caseLink",
              caseId: "form-query-repeated-keys",
              label:
                "URLSearchParams.get() returns only the first value for repeated keys",
            },
            { type: "text", value: ". At the file layer, " },
            {
              type: "caseLink",
              caseId: "filehandle-writefile-leaves-tail",
              label:
                "writing shorter content to an open FileHandle leaves old tail bytes behind",
            },
            { type: "text", value: "." },
          ],
        ],
      },
    ],
  },
  {
    slug: "content-standard",
    title: "Oddstate content standard",
    summary:
      "How we choose, research, write, test, and review edge cases before adding them to Oddstate.",
    accent: "glacier",
    readingMinutes: 4,
    sections: [],
  },
];

export function listGuides(): readonly GuideArticle[] {
  return guidesList;
}

export function getGuide(slug: string): GuideArticle | undefined {
  const found = guidesList.find((guide) => guide.slug === slug);

  if (!found) {
    return undefined;
  }

  if (found.slug === "content-standard") {
    return {
      ...found,
      markdownSections: readCanonicalContentStandard(),
    };
  }

  return found;
}

export function resolveGuideCaseHref(caseId: string): string {
  const record = getCase(caseId);

  if (!record) {
    throw new Error(`Guide references unknown corpus case "${caseId}".`);
  }

  return casePath(record.id);
}

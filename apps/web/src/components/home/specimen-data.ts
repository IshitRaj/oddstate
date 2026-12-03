import caseMetadata from "../../../../../corpus/cases/text-and-encoding/emoji-grapheme-length/case.json";
import expectedFixture from "../../../../../corpus/cases/text-and-encoding/emoji-grapheme-length/fixtures/expected.json";
import inputFixture from "../../../../../corpus/cases/text-and-encoding/emoji-grapheme-length/fixtures/input.json";

export interface EmojiCodePointPart {
  symbol: string;
  hex: string;
  shortHex: string;
  isJoiner: boolean;
}

export interface EmojiUtf16UnitEntry {
  hex: string;
  stripIndex: number;
}

export interface EmojiUtf16Group {
  units: EmojiUtf16UnitEntry[];
  isSurrogatePair: boolean;
}

const featuredEmoji = inputFixture[0];
const featuredExpected = expectedFixture[0];

if (!featuredEmoji || !featuredExpected) {
  throw new Error(
    "The emoji-grapheme-length fixture is missing its primary emoji specimen.",
  );
}

const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
const graphemeCount = Array.from(segmenter.segment(featuredEmoji)).length;

const codePoints: EmojiCodePointPart[] = [];
const utf16Groups: EmojiUtf16Group[] = [];
let runningStripIndex = 0;

for (const scalar of Array.from(featuredEmoji)) {
  const point = scalar.codePointAt(0) ?? 0;
  const isJoiner = point === 0x200d;
  const shortHex = point.toString(16).toUpperCase().padStart(4, "0");

  codePoints.push({
    symbol: isJoiner ? "ZWJ" : scalar,
    hex: `U+${shortHex}`,
    shortHex,
    isJoiner,
  });

  const units: EmojiUtf16UnitEntry[] = Array.from(
    { length: scalar.length },
    (_, index) => {
      const entry = {
        hex: scalar
          .charCodeAt(index)
          .toString(16)
          .toUpperCase()
          .padStart(4, "0"),
        stripIndex: runningStripIndex,
      };
      runningStripIndex += 1;

      return entry;
    },
  );

  utf16Groups.push({
    units,
    isSurrogatePair: units.length === 2,
  });
}

if (
  graphemeCount !== featuredExpected.graphemes.length ||
  codePoints.length !== featuredExpected.codePoints ||
  runningStripIndex !== featuredExpected.codeUnits
) {
  throw new Error(
    "The emoji-grapheme-length specimen does not match its expected corpus counts.",
  );
}

// Compute the exact Unicode breakdown at build time so the browser skips Intl.Segmenter setup.
export const emojiLengthSpecimen = {
  caseId: caseMetadata.id,
  category: caseMetadata.category,
  emoji: featuredEmoji,
  graphemeCount: featuredExpected.graphemes.length,
  codePointCount: featuredExpected.codePoints,
  codeUnitCount: featuredExpected.codeUnits,
  codePoints,
  utf16Groups,
  caseUrl: `/cases/${caseMetadata.id}`,
} as const;

export type EmojiLengthSpecimen = typeof emojiLengthSpecimen;

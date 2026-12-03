import caseMetadata from "../../../../../corpus/cases/dates-and-times/lord-howe-dst-gap/case.json";
import expectedFixture from "../../../../../corpus/cases/dates-and-times/lord-howe-dst-gap/fixtures/expected.json";
import inputFixture from "../../../../../corpus/cases/dates-and-times/lord-howe-dst-gap/fixtures/input.json";

function parseLocalMinutes(timestamp: string): number {
  const timePart = timestamp.slice(11, 16);
  const [hoursText, minutesText] = timePart.split(":");
  const hours = Number(hoursText);
  const minutes = Number(minutesText);

  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) {
    throw new Error(`Invalid local timestamp in hero fixture: ${timestamp}`);
  }

  return hours * 60 + minutes;
}

const beforeGapMinute = parseLocalMinutes(inputFixture.beforeGap);
const inGapMinute = parseLocalMinutes(inputFixture.inGap);
const afterGapMinute = parseLocalMinutes(inputFixture.afterGap);
const resolvedInGapMinute =
  expectedFixture.resolvedLocalHour * 60 + expectedFixture.resolvedLocalMinute;
const shiftMinutes =
  expectedFixture.offsetBeforeInMinutes - expectedFixture.offsetAfterInMinutes;
const gapStartMinute = beforeGapMinute + 1;
const gapEndMinute = afterGapMinute;
const stepMinutes = 5;
const rangeStartMinute = gapStartMinute - shiftMinutes;
const slatsPerZone = shiftMinutes / stepMinutes;
const initialIndex = (inGapMinute - rangeStartMinute) / stepMinutes;

if (
  shiftMinutes <= 0 ||
  gapEndMinute - gapStartMinute !== shiftMinutes ||
  resolvedInGapMinute - inGapMinute !== shiftMinutes ||
  !Number.isInteger(slatsPerZone) ||
  !Number.isInteger(initialIndex)
) {
  throw new Error(
    "The hero time-fault fixture does not match the expected 5-minute transition geometry.",
  );
}

// Import only the featured corpus fixture at build time; the browser never loads the full corpus.
export const heroFaultSpecimen = {
  caseId: caseMetadata.id,
  locationLabel: "Lord Howe",
  timeZone: caseMetadata.verification.timeZone,
  date: inputFixture.inGap.slice(0, 10),
  rangeStartMinute,
  stepMinutes,
  slatsPerZone,
  totalSlats: slatsPerZone * 3,
  initialIndex,
} as const;

export type HeroFaultSpecimen = typeof heroFaultSpecimen;

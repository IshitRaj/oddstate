import caseMetadata from "../../../../../corpus/cases/dates-and-times/date-only-utc/case.json";
import inputFixture from "../../../../../corpus/cases/dates-and-times/date-only-utc/fixtures/input.json";

const primaryFixture = caseMetadata.fixtures.find(
  (fixture) => fixture.role === "input",
);

if (!primaryFixture) {
  throw new Error(
    `Expected an input fixture in corpus case ${caseMetadata.id}.`,
  );
}

const sampleJsonSnippet = `{ "dateOnly": "${inputFixture.dateOnly}" }`;

// Derive real fixture, CLI and core library examples directly from the canonical corpus.
export const fixtureTransferSpecimen = {
  caseId: caseMetadata.id,
  fixtureId: primaryFixture.id,
  fixtureFile: primaryFixture.file,
  sampleJsonSnippet,
  cliCommand: `oddstate fixture ${caseMetadata.id} ${primaryFixture.id}`,
  coreCall: `getFixture("${caseMetadata.id}", "${primaryFixture.id}")`,
  fixturesUrl: "/tools/fixtures",
  cliDocsUrl: "/tools/cli",
  coreDocsUrl: "/tools/core",
} as const;

export type FixtureTransferSpecimen = typeof fixtureTransferSpecimen;

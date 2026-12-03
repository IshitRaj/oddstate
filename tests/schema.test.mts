import assert from "node:assert/strict";
import { test } from "node:test";

import {
  caseMetadataSchema,
  categoryListSchema,
  fixtureSchema,
  referenceSchema,
  runtimeCompatibilitySchema,
  verificationSchema,
} from "@oddstate/schema";

import type { CaseMetadata as ValidatedCase } from "@oddstate/schema";

import type { CaseMetadata as PublicCase } from "../packages/core/src/types.js";
import { exampleCategory, exampleMetadata } from "./corpus-test-data.mts";

test("public declarations match the private schema output", () => {
  type Equal<A, B> = [A, B] extends [B, A] ? true : false;
  const matches: Equal<PublicCase, ValidatedCase> = true;
  assert.equal(matches, true);
});

test("case and category contracts accept valid data and reject unknown fields", () => {
  const metadata = exampleMetadata("example-case");

  assert.deepEqual(caseMetadataSchema.parse(metadata), metadata);
  assert.deepEqual(categoryListSchema.parse([exampleCategory]), [
    exampleCategory,
  ]);
  assert.equal(
    caseMetadataSchema.safeParse({ ...metadata, categoryId: metadata.category })
      .success,
    false,
  );
  assert.equal(
    categoryListSchema.safeParse([{ ...exampleCategory, id: "Bad ID" }])
      .success,
    false,
  );
  assert.equal(
    caseMetadataSchema.safeParse({ ...metadata, summary: "  " }).success,
    false,
  );
});

test("references require a recognised kind and a web URL", () => {
  const reference = {
    title: "Reference",
    url: "https://example.com/spec#section",
    kind: "specification",
  };

  assert.deepEqual(referenceSchema.parse(reference), reference);
  assert.equal(
    referenceSchema.safeParse({ ...reference, url: "file:///tmp/spec" })
      .success,
    false,
  );
  assert.equal(
    referenceSchema.safeParse({ ...reference, url: "/spec" }).success,
    false,
  );
  assert.equal(
    referenceSchema.safeParse({ ...reference, kind: "unclassified" }).success,
    false,
  );
});

test("fixtures require a local filename, supported format and meaningful role", () => {
  const fixture = {
    id: "expected-bytes",
    file: "expected.bin",
    format: "binary",
    role: "expected",
    description: "Expected bytes.",
  };
  assert.deepEqual(fixtureSchema.parse(fixture), fixture);

  for (const file of [
    "../expected.bin",
    "/expected.bin",
    "nested/expected.bin",
    "nested\\expected.bin",
  ]) {
    assert.equal(
      fixtureSchema.safeParse({ ...fixture, file }).success,
      false,
      file,
    );
  }

  assert.equal(
    fixtureSchema.safeParse({ ...fixture, format: "csv" }).success,
    false,
  );
  assert.equal(
    fixtureSchema.safeParse({ ...fixture, role: "unknown" }).success,
    false,
  );
});

test("verification evidence requires a calendar date and exact Node version", () => {
  const { verification } = exampleMetadata("example-case");
  const { evidence } = verification;

  assert.deepEqual(verificationSchema.parse(verification), verification);
  assert.equal(
    verificationSchema.safeParse({
      evidence: { ...evidence, date: "2025-02-29" },
    }).success,
    false,
  );
  assert.equal(
    verificationSchema.safeParse({
      evidence: { ...evidence, nodeVersion: "24.x" },
    }).success,
    false,
  );
  assert.equal(
    verificationSchema.safeParse({ ...verification, timeZone: "+05:30" })
      .success,
    false,
  );
});

test("runtime compatibility requires a supported runtime and a positive integer major", () => {
  assert.equal(
    runtimeCompatibilitySchema.safeParse({ runtime: "node", minimumMajor: 24 })
      .success,
    true,
  );
  assert.equal(
    runtimeCompatibilitySchema.safeParse({
      runtime: "node",
      minimumMajor: 24.1,
    }).success,
    false,
  );
  assert.equal(
    runtimeCompatibilitySchema.safeParse({
      runtime: "browser",
      minimumMajor: 24,
    }).success,
    false,
  );
});

import { z } from "zod";

const nonBlankText = z.string().trim().min(1);

export const identifierSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase kebab-case identifier");

export const categorySchema = z.strictObject({
  id: identifierSchema,
  title: nonBlankText,
  description: nonBlankText,
});

export const categoryListSchema = z.array(categorySchema).min(1);

export const referenceSchema = z.strictObject({
  title: nonBlankText,
  url: z.url({ protocol: /^https?$/ }),
  kind: z.enum(["specification", "documentation", "source-data"]),
});

export const runtimeCompatibilitySchema = z.strictObject({
  runtime: z.literal("node"),
  minimumMajor: z.int().positive(),
  notes: nonBlankText.optional(),
});

export const fixtureSchema = z.strictObject({
  id: identifierSchema,
  file: z
    .string()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:json|txt|bin)$/,
      "Use a lowercase fixture filename ending in .json, .txt or .bin",
    ),
  format: z.enum(["json", "text", "binary"]),
  role: z.enum(["input", "expected"]),
  description: nonBlankText,
});

export const verificationSchema = z.strictObject({
  timeZone: z
    .string()
    .regex(
      /^[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+)+$/,
      "Use a named time zone such as America/Los_Angeles",
    )
    .optional(),
  evidence: z.strictObject({
    date: z.iso.date(),
    nodeVersion: z
      .string()
      .regex(/^\d+\.\d+\.\d+$/, "Use an exact Node version"),
    platform: identifierSchema,
    architecture: identifierSchema,
    tzdataVersion: nonBlankText.optional(),
    scenarioHash: z
      .string()
      .regex(/^[a-f0-9]{64}$/, "Use a SHA-256 scenario hash"),
  }),
});

export const caseMetadataSchema = z.strictObject({
  id: identifierSchema,
  title: nonBlankText,
  summary: nonBlankText,
  category: identifierSchema,
  relatedCases: z.array(identifierSchema).optional(),
  references: z.array(referenceSchema).min(1),
  compatibility: runtimeCompatibilitySchema,
  fixtures: z.array(fixtureSchema).min(1),
  verification: verificationSchema,
});

export type Category = z.infer<typeof categorySchema>;
export type Reference = z.infer<typeof referenceSchema>;
export type RuntimeCompatibility = z.infer<typeof runtimeCompatibilitySchema>;
export type Fixture = z.infer<typeof fixtureSchema>;

/** The configured reproducer time zone and evidence from the recorded run. */
export type Verification = z.infer<typeof verificationSchema>;
export type CaseMetadata = z.infer<typeof caseMetadataSchema>;

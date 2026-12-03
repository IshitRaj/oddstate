/** Data contracts carried by the public corpus snapshot. */
export interface Category {
  id: string;
  title: string;
  description: string;
}

export interface Reference {
  title: string;
  url: string;
  kind: "specification" | "documentation" | "source-data";
}

export interface RuntimeCompatibility {
  runtime: "node";
  minimumMajor: number;
  notes?: string | undefined;
}

export interface Fixture {
  id: string;
  file: string;
  format: "json" | "text" | "binary";
  role: "input" | "expected";
  description: string;
}

export interface Verification {
  timeZone?: string | undefined;
  evidence: {
    date: string;
    nodeVersion: string;
    platform: string;
    architecture: string;
    tzdataVersion?: string | undefined;
    scenarioHash: string;
  };
}

export interface CaseMetadata {
  id: string;
  title: string;
  summary: string;
  category: string;
  relatedCases?: string[] | undefined;
  references: Reference[];
  compatibility: RuntimeCompatibility;
  fixtures: Fixture[];
  verification: Verification;
}

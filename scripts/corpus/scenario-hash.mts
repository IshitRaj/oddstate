import { createHash } from "node:crypto";

import type { CaseMetadata } from "@oddstate/schema";

type ScenarioMetadata = Pick<
  CaseMetadata,
  "id" | "category" | "compatibility" | "fixtures"
> & { verification: Pick<CaseMetadata["verification"], "timeZone"> };

export function hashScenario(
  metadata: ScenarioMetadata,
  testSource: string,
  fixtureContents: ReadonlyMap<string, string | Buffer>,
): string {
  const fixtures = metadata.fixtures.map(({ id, file, format, role }) => {
    const content = fixtureContents.get(id);
    if (content === undefined) {
      throw new Error(`Missing fixture ${metadata.id}/${id}`);
    }
    return [id, file, format, role, sha256(content)];
  });

  return sha256(
    JSON.stringify([
      "oddstate-scenario-v1",
      metadata.id,
      metadata.category,
      metadata.compatibility.runtime,
      metadata.compatibility.minimumMajor,
      metadata.verification.timeZone ?? "Etc/UTC",
      testSource.replaceAll("\r\n", "\n"),
      fixtures,
    ]),
  );
}

function sha256(content: string | Buffer): string {
  return createHash("sha256").update(content).digest("hex");
}

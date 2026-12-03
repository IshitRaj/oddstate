import type { CaseSummary, Category, EdgeCase } from "@oddstate/core";

export function writeJson(value: object) {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

export function writeCaseSummaries(
  cases: CaseSummary[],
  json: boolean,
  emptyMessage = "No cases found.",
) {
  if (json) {
    writeJson(cases);
    return;
  }

  if (cases.length === 0) {
    process.stdout.write(`${emptyMessage}\n`);
    return;
  }

  const entries = cases.map(
    ({ id, title, category, summary }) =>
      `${id}  ${title} [${category}]\n  ${summary}`,
  );

  process.stdout.write(`${entries.join("\n\n")}\n`);
}

export function writeCategories(categories: Category[], json: boolean) {
  if (json) {
    writeJson(categories);
    return;
  }

  const entries = categories.map(
    ({ id, title, description }) => `${id}  ${title}\n  ${description}`,
  );

  process.stdout.write(`${entries.join("\n\n")}\n`);
}

export function writeCase(edgeCase: EdgeCase, json: boolean) {
  const { id, category } = edgeCase;
  const reproduction = {
    testPath: `corpus/cases/${category}/${id}/verify.test.mts`,
    command: `pnpm corpus:verify --case ${id}`,
  };
  if (json) {
    writeJson({ ...edgeCase, reproduction });
    return;
  }

  const lines = [
    edgeCase.markdown.trimEnd(),
    "",
    `Case ID  ${edgeCase.id}`,
    `Category  ${edgeCase.category}`,
    "",
    "Fixtures",
  ];

  for (const { id, role, format, file, description } of edgeCase.fixtures) {
    lines.push(`  ${id}  ${role}, ${format}, ${file}`, `    ${description}`);
  }

  lines.push("", "References");

  for (const { title, url } of edgeCase.references) {
    lines.push(`  ${title}`, `    ${url}`);
  }

  if (edgeCase.relatedCases?.length) {
    lines.push(
      "",
      "Related cases",
      ...edgeCase.relatedCases.map((id) => `  ${id}`),
    );
  }

  lines.push(
    "",
    "Reproduce from the repository root",
    `  Test     ${reproduction.testPath}`,
    `  Command  ${reproduction.command}`,
  );

  process.stdout.write(`${lines.join("\n")}\n`);
}

export function writeEvidence(
  { id, compatibility, verification }: EdgeCase,
  json: boolean,
) {
  if (json) {
    writeJson({ id, compatibility, verification });
    return;
  }

  const { minimumMajor, notes } = compatibility;
  const { evidence, timeZone } = verification;
  const lines = [
    `Recorded verification for ${id}`,
    `  Date          ${evidence.date}`,
    `  Node version  ${evidence.nodeVersion}`,
    `  Platform      ${evidence.platform}/${evidence.architecture}`,
  ];

  if (evidence.tzdataVersion !== undefined) {
    lines.push(`  tzdata        ${evidence.tzdataVersion}`);
  }

  // The time zone configures the reproducer. The fields above describe the recorded run.
  lines.push("", `Reproducer requires Node ${minimumMajor} or newer.`);

  if (timeZone !== undefined) {
    lines.push(`  Time zone     ${timeZone}`);
  }

  if (notes !== undefined) {
    lines.push(notes);
  }

  process.stdout.write(`${lines.join("\n")}\n`);
}

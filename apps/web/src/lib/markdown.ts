export type InlineNode =
  | { type: "text"; value: string }
  | { type: "code"; value: string }
  | { type: "strong"; value: string }
  | { type: "link"; label: string; href: string };

export type MarkdownBlock =
  | { type: "paragraph"; inlines: InlineNode[] }
  | { type: "list"; ordered: boolean; items: InlineNode[][] }
  | { type: "code"; language: string; value: string };

export interface MarkdownSection {
  id: string;
  heading: string;
  blocks: MarkdownBlock[];
}

export interface ParsedCaseMarkdown {
  title: string | null;
  lead: MarkdownBlock[];
  sections: MarkdownSection[];
}

function slugifyHeading(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Parses inline code spans, bold spans and links without altering literal characters. */
export function parseInlines(source: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;

  for (const match of source.matchAll(pattern)) {
    const index = match.index ?? 0;

    if (index > lastIndex) {
      nodes.push({ type: "text", value: source.slice(lastIndex, index) });
    }

    const token = match[0];

    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push({ type: "code", value: token.slice(1, -1) });
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push({ type: "strong", value: token.slice(2, -2) });
    } else if (token.startsWith("[")) {
      const divider = token.indexOf("](");

      if (divider > 1 && token.endsWith(")")) {
        nodes.push({
          type: "link",
          label: token.slice(1, divider),
          href: token.slice(divider + 2, -1),
        });
      } else {
        nodes.push({ type: "text", value: token });
      }
    }

    lastIndex = index + token.length;
  }

  if (lastIndex < source.length) {
    nodes.push({ type: "text", value: source.slice(lastIndex) });
  }

  return nodes;
}

function parseBlocks(lines: string[]): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const rawLine = lines[index] ?? "";
    const trimmed = rawLine.trim();

    if (trimmed.length === 0) {
      index += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      index += 1;

      while (index < lines.length) {
        const line = lines[index] ?? "";

        if (line.trim().startsWith("```")) {
          index += 1;
          break;
        }

        codeLines.push(line);
        index += 1;
      }

      blocks.push({
        type: "code",
        language,
        value: codeLines.join("\n"),
      });
      continue;
    }

    const unorderedMatch = /^[-*+]\s+(.*)$/.exec(trimmed);
    const orderedMatch = /^\d+\.\s+(.*)$/.exec(trimmed);

    if (unorderedMatch || orderedMatch) {
      const ordered = Boolean(orderedMatch);
      const itemLines: string[] = [];

      while (index < lines.length) {
        const line = lines[index] ?? "";
        const lineTrimmed = line.trim();

        if (lineTrimmed.length === 0) {
          index += 1;
          break;
        }

        const nextUnordered = /^[-*+]\s+(.*)$/.exec(lineTrimmed);
        const nextOrdered = /^\d+\.\s+(.*)$/.exec(lineTrimmed);

        if (!ordered && nextUnordered) {
          itemLines.push(nextUnordered[1] ?? "");
          index += 1;
          continue;
        }

        if (ordered && nextOrdered) {
          itemLines.push(nextOrdered[1] ?? "");
          index += 1;
          continue;
        }

        // Wrapped continuation line belonging to the current list item.
        if (itemLines.length > 0 && !lineTrimmed.startsWith("#")) {
          const lastIdx = itemLines.length - 1;
          const prev = itemLines[lastIdx] ?? "";
          itemLines[lastIdx] = `${prev} ${lineTrimmed}`;
          index += 1;
          continue;
        }

        break;
      }

      blocks.push({
        type: "list",
        ordered,
        items: itemLines.map((item) => parseInlines(item)),
      });
      continue;
    }

    const paragraphLines: string[] = [];

    while (index < lines.length) {
      const line = lines[index] ?? "";
      const lineTrimmed = line.trim();

      if (
        lineTrimmed.length === 0 ||
        lineTrimmed.startsWith("```") ||
        /^[-*+]\s+/.test(lineTrimmed) ||
        /^\d+\.\s+/.test(lineTrimmed)
      ) {
        break;
      }

      paragraphLines.push(lineTrimmed);
      index += 1;
    }

    if (paragraphLines.length > 0) {
      blocks.push({
        type: "paragraph",
        inlines: parseInlines(paragraphLines.join(" ")),
      });
    }
  }

  return blocks;
}

/** Splits a canonical Oddstate case README into its title, opening lead and sections. */
export function parseCaseMarkdown(markdown: string): ParsedCaseMarkdown {
  const normalized = markdown.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");

  let title: string | null = null;
  let currentHeading: string | null = null;
  let buffer: string[] = [];

  const leadLines: string[] = [];
  const rawSections: Array<{ heading: string; lines: string[] }> = [];

  function flushBuffer() {
    if (currentHeading === null) {
      leadLines.push(...buffer);
    } else {
      rawSections.push({ heading: currentHeading, lines: [...buffer] });
    }

    buffer = [];
  }

  for (const line of lines) {
    if (title === null && line.startsWith("# ")) {
      title = line.slice(2).trim();
      continue;
    }

    if (line.startsWith("## ")) {
      flushBuffer();
      currentHeading = line.slice(3).trim();
      continue;
    }

    buffer.push(line);
  }

  flushBuffer();

  return {
    title,
    lead: parseBlocks(leadLines),
    sections: rawSections.map((section) => ({
      id: slugifyHeading(section.heading),
      heading: section.heading,
      blocks: parseBlocks(section.lines),
    })),
  };
}

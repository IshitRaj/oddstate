import Link from "next/link";
import { Fragment } from "react";
import type { InlineNode, MarkdownBlock } from "@/lib/markdown";
import { siteUrl } from "@/lib/seo";
import styles from "./shared.module.css";

function renderInlines(inlines: readonly InlineNode[]) {
  return inlines.map((node, index) => {
    const key = `${node.type}-${index}`;

    switch (node.type) {
      case "text": {
        return <Fragment key={key}>{node.value}</Fragment>;
      }
      case "code": {
        return <code key={key}>{node.value}</code>;
      }
      case "strong": {
        return <strong key={key}>{node.value}</strong>;
      }
      case "link": {
        // Canonical links also work when corpus Markdown is read outside the site.
        const href = node.href.startsWith(`${siteUrl}/`)
          ? node.href.slice(siteUrl.length)
          : node.href;

        if (href.startsWith("/")) {
          return (
            <Link key={key} href={href}>
              {node.label}
            </Link>
          );
        }

        return (
          <a
            key={key}
            href={node.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {node.label}
          </a>
        );
      }
    }
  });
}

export function MarkdownBlocks({
  blocks,
  className,
  reveal = false,
}: {
  blocks: readonly MarkdownBlock[];
  className?: string | undefined;
  reveal?: boolean | undefined;
}) {
  const revealAttr = reveal ? "" : undefined;

  return (
    <div className={`${styles.prose} ${className ?? ""}`}>
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;

        switch (block.type) {
          case "paragraph": {
            return (
              <p key={key} data-reveal-item={revealAttr}>
                {renderInlines(block.inlines)}
              </p>
            );
          }
          case "list": {
            const ListTag = block.ordered ? "ol" : "ul";
            return (
              <ListTag key={key}>
                {block.items.map((item, itemIndex) => (
                  <li
                    key={`${key}-item-${itemIndex}`}
                    data-reveal-item={revealAttr}
                  >
                    {renderInlines(item)}
                  </li>
                ))}
              </ListTag>
            );
          }
          case "code": {
            return (
              <pre key={key} data-reveal-item={revealAttr}>
                <code>{block.value}</code>
              </pre>
            );
          }
        }
      })}
    </div>
  );
}

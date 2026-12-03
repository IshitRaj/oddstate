"use client";

import { useState } from "react";
import sys from "@/components/editorial/editorial-system.module.css";
import { CopyButton } from "@/components/shared/copy-button";
import styles from "./tools.module.css";

type CliCommandName =
  | "show"
  | "search"
  | "fixture"
  | "list"
  | "evidence"
  | "related"
  | "categories";

export interface CliSampleCaseOption {
  id: string;
  fixtureId: string;
  fixtureFile: string;
}

export function CliCommandBuilder({
  categories,
  sampleCases,
}: {
  categories: readonly { id: string; title: string }[];
  sampleCases: readonly CliSampleCaseOption[];
}) {
  const [command, setCommand] = useState<CliCommandName>("show");
  const [selectedCaseId, setSelectedCaseId] = useState(
    sampleCases[0]?.id ?? "utf8-split-sequence",
  );
  const [selectedCategory, setSelectedCategory] = useState(
    categories[0]?.id ?? "dates-and-times",
  );
  const [searchQuery, setSearchQuery] = useState("unicode");
  const [jsonFlag, setJsonFlag] = useState(false);
  const [outputFileFlag, setOutputFileFlag] = useState(true);

  const selectedCase =
    sampleCases.find((item) => item.id === selectedCaseId) ?? sampleCases[0];

  let builtCommand = jsonFlag ? "oddstate --json " : "oddstate ";

  switch (command) {
    case "categories": {
      builtCommand += "categories";
      break;
    }
    case "list": {
      builtCommand += `list --category ${selectedCategory} --node-major 24`;
      break;
    }
    case "search": {
      const cleaned = searchQuery.trim() || "date UTC";
      const escaped = cleaned.replace(/["\\$`]/g, "\\$&");
      const endOfOptions = cleaned.startsWith("-") ? "-- " : "";
      builtCommand += `search ${endOfOptions}"${escaped}"`;
      break;
    }
    case "show": {
      builtCommand += `show ${selectedCase?.id ?? ""}`;
      break;
    }
    case "related": {
      builtCommand += `related ${selectedCase?.id ?? ""}`;
      break;
    }
    case "evidence": {
      builtCommand += `evidence ${selectedCase?.id ?? ""}`;
      break;
    }
    case "fixture": {
      builtCommand += `fixture ${selectedCase?.id ?? ""} ${selectedCase?.fixtureId ?? ""}`;
      if (outputFileFlag && !jsonFlag && selectedCase?.fixtureFile) {
        builtCommand += ` -o ${selectedCase.fixtureFile}`;
      }
      break;
    }
  }

  const commandNames: readonly CliCommandName[] = [
    "show",
    "search",
    "fixture",
    "list",
    "evidence",
    "related",
    "categories",
  ];

  return (
    <div className={sys.charcoalPlate} data-reveal-item="">
      <div className={sys.charcoalInner}>
        <div
          className={styles.builderTabs}
          role="group"
          aria-label="Choose CLI command"
        >
          {commandNames.map((name) => (
            <button
              key={name}
              type="button"
              className={styles.builderTab}
              data-active={command === name}
              aria-pressed={command === name}
              onClick={() => setCommand(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <div className={styles.builderControls}>
          {command === "list" ? (
            <select
              className={styles.builderSelect}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Choose category"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.title} ({cat.id})
                </option>
              ))}
            </select>
          ) : null}

          {command === "search" ? (
            <input
              type="text"
              className={styles.builderInput}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search query"
            />
          ) : null}

          {command === "show" ||
          command === "related" ||
          command === "evidence" ||
          command === "fixture" ? (
            <select
              className={styles.builderSelect}
              value={selectedCaseId}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              aria-label="Choose case"
            >
              {sampleCases.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id}
                </option>
              ))}
            </select>
          ) : null}

          <button
            type="button"
            className={styles.builderFlag}
            data-active={jsonFlag}
            aria-pressed={jsonFlag}
            onClick={() => setJsonFlag((prev) => !prev)}
          >
            --json
          </button>

          {command === "fixture" && !jsonFlag && selectedCase ? (
            <button
              type="button"
              className={styles.builderFlag}
              data-active={outputFileFlag}
              aria-pressed={outputFileFlag}
              onClick={() => setOutputFileFlag((prev) => !prev)}
            >
              -o {selectedCase.fixtureFile}
            </button>
          ) : null}
        </div>

        <div className={styles.builderOutput}>
          <code className={styles.builderCmd}>$ {builtCommand}</code>
          <CopyButton
            value={builtCommand}
            tone="dark"
            ariaLabel="Copy built CLI command"
          />
        </div>
      </div>
    </div>
  );
}

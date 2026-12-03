import styles from "./footer.module.css";

interface PixelCell {
  col: number;
  row: number;
  fill: string;
  opacity?: number | undefined;
  outline?: boolean | undefined;
}

interface AccentSpec {
  fill: string;
  opacity: number;
}

interface AmbientClusterCell {
  col: number;
  row: number;
  fill?: string | undefined;
  opacity?: number | undefined;
  outline?: boolean | undefined;
}

// Full-height desktop field (1920 × 352 = 120 cols × 22 rows, 16px pitch, 14px blocks).
// Centered via CSS so content (1008px) always spans cols 28.5..91.5 across 1024px–1920px screens.
const desktopCols = 120;
const desktopRows = 22;
const desktopPitch = 16;
const desktopSize = 14;

// Full-height mobile field (600 × 600 = 50 cols × 50 rows, 12px pitch, 10px blocks).
// Centered via CSS so 390px spans cols 9..41 and 412px spans cols 8..42.
const mobileCols = 50;
const mobileRows = 50;
const mobilePitch = 12;
const mobileSize = 10;

// Deterministic hash in [0, 1) so static server builds produce identical composed artwork.
function cellNoise(col: number, row: number, seed: number): number {
  const n =
    Math.imul(col + 17, 374761393) +
    Math.imul(row + 31, 668265263) +
    Math.imul(seed, 1442695041);
  const mixed = Math.imul(n ^ (n >>> 13), 1274126177);

  return ((mixed ^ (mixed >>> 16)) >>> 0) / 4294967296;
}

// Local 2×2 affinity groups pixels into natural quiet clusters instead of random isolated confetti.
function clusterAffinity(col: number, row: number, seed: number): number {
  const groupCol = Math.floor(col / 2);
  const groupRow = Math.floor(row / 2);

  return (
    cellNoise(groupCol, groupRow, seed + 5) * 0.56 +
    cellNoise(col, row, seed) * 0.44
  );
}

// Curated Digital Curiosity accent tiles nestled organically inside dense bottom and flank clusters.
const desktopAccents = new Map<string, AccentSpec>([
  // Left corner & left flank ascent
  ["16,7", { fill: "#B7E9E1", opacity: 0.62 }],
  ["18,4", { fill: "#B7E9E1", opacity: 0.7 }],
  ["19,2", { fill: "#FF9FD2", opacity: 0.46 }],
  ["20,6", { fill: "#4145F5", opacity: 0.22 }],
  ["21,2", { fill: "#B7E9E1", opacity: 0.72 }],
  ["22,3", { fill: "#4145F5", opacity: 0.27 }],
  ["24,1", { fill: "#B7E9E1", opacity: 0.65 }],
  ["26,0", { fill: "#FF9FD2", opacity: 0.48 }],
  ["17,11", { fill: "#FF9FD2", opacity: 0.34 }],
  // Grounded bottom floor across the centre
  ["35,1", { fill: "#FF9FD2", opacity: 0.44 }],
  ["44,0", { fill: "#B7E9E1", opacity: 0.7 }],
  ["52,2", { fill: "#4145F5", opacity: 0.22 }],
  ["59,1", { fill: "#B7E9E1", opacity: 0.64 }],
  ["69,0", { fill: "#4145F5", opacity: 0.25 }],
  ["78,1", { fill: "#FF9FD2", opacity: 0.42 }],
  ["86,0", { fill: "#B7E9E1", opacity: 0.68 }],
  // Right corner & right flank ascent
  ["94,2", { fill: "#B7E9E1", opacity: 0.72 }],
  ["96,1", { fill: "#FF9FD2", opacity: 0.48 }],
  ["98,2", { fill: "#4145F5", opacity: 0.28 }],
  ["99,4", { fill: "#B7E9E1", opacity: 0.7 }],
  ["100,8", { fill: "#FF9FD2", opacity: 0.36 }],
  ["101,3", { fill: "#FF9FD2", opacity: 0.44 }],
  ["102,5", { fill: "#4145F5", opacity: 0.26 }],
  ["103,1", { fill: "#B7E9E1", opacity: 0.74 }],
  ["102,12", { fill: "#B7E9E1", opacity: 0.56 }],
  // Ultrawide outer wings
  ["10,3", { fill: "#B7E9E1", opacity: 0.65 }],
  ["109,3", { fill: "#FF9FD2", opacity: 0.42 }],
]);

// Subtle calm clusters placed specifically in open middle pockets surrounding desktop footer content.
// Every coordinate stays clear of the Oddstate wordmark, horizontal link rows, colophon and Back to top.
const desktopMiddleAtmosphere: readonly AmbientClusterCell[] = [
  // Open left-middle pocket beneath [▪] oddstate and above "80 cases, 7 domains" (cols 29..45, rows 8..13)
  { col: 29, row: 11, fill: "#EFEFF6" },
  { col: 30, row: 11, fill: "#F3F3F9" },
  { col: 30, row: 10, fill: "#ECECF4" },
  { col: 31, row: 10, fill: "#F2F2F8" },
  { col: 31, row: 9, fill: "#F4F4FA" },
  { col: 32, row: 10, fill: "#B7E9E1", opacity: 0.54 },
  { col: 33, row: 9, outline: true, fill: "#E6E6F0" },
  { col: 35, row: 12, fill: "#F4F4FA" },
  { col: 36, row: 12, fill: "#F1F1F7" },
  { col: 36, row: 11, fill: "#F5F5FA" },
  { col: 37, row: 11, fill: "#FF9FD2", opacity: 0.32 },
  { col: 39, row: 9, fill: "#F3F3F9" },
  { col: 40, row: 9, fill: "#F0F0F6" },
  { col: 40, row: 8, fill: "#F5F5FA" },
  { col: 42, row: 11, outline: true, fill: "#EAEAF3" },

  // Open corridor between wordmark and Navigate column (cols 42..47, rows 15..19)
  { col: 43, row: 18, fill: "#F4F4FA" },
  { col: 44, row: 18, fill: "#F0F0F7" },
  { col: 44, row: 17, fill: "#F5F5FA" },
  { col: 46, row: 16, outline: true, fill: "#EAEAF3" },

  // Open central breathing corridor between Open source hairline and bottom floor (cols 46..79, rows 3..6)
  { col: 47, row: 4, fill: "#F2F2F8" },
  { col: 48, row: 4, fill: "#EFEFF6" },
  { col: 48, row: 5, fill: "#F5F5FA" },
  { col: 49, row: 4, fill: "#F4F4FA" },
  { col: 51, row: 5, outline: true, fill: "#E9E9F2" },
  { col: 55, row: 4, fill: "#F3F3F9" },
  { col: 56, row: 4, fill: "#EFEFF6" },
  { col: 56, row: 5, fill: "#B7E9E1", opacity: 0.5 },
  { col: 57, row: 4, fill: "#F5F5FA" },
  { col: 63, row: 5, fill: "#F4F4FA" },
  { col: 64, row: 5, fill: "#F1F1F7" },
  { col: 64, row: 4, fill: "#EFEFF6" },
  { col: 65, row: 4, fill: "#F5F5FA" },
  { col: 67, row: 5, outline: true, fill: "#EAEAF3" },
  { col: 72, row: 4, fill: "#F2F2F8" },
  { col: 73, row: 4, fill: "#F4F4FA" },
  { col: 73, row: 5, fill: "#4145F5", opacity: 0.2 },
  { col: 74, row: 4, fill: "#F0F0F7" },
  { col: 78, row: 5, fill: "#F4F4FA" },

  // Open upper-right pocket past Navigate / Developers links (cols 78..91, rows 14..20)
  { col: 79, row: 19, fill: "#F4F4FA" },
  { col: 80, row: 19, fill: "#F1F1F7" },
  { col: 80, row: 18, outline: true, fill: "#EAEAF3" },
  { col: 83, row: 19, fill: "#F3F3F9" },
  { col: 84, row: 19, fill: "#EFEFF6" },
  { col: 84, row: 18, fill: "#F4F4FA" },
  { col: 85, row: 18, fill: "#B7E9E1", opacity: 0.52 },
  { col: 86, row: 19, fill: "#F2F2F8" },
  { col: 87, row: 17, fill: "#F4F4FA" },
  { col: 88, row: 17, fill: "#EFEFF6" },
  { col: 88, row: 16, fill: "#F3F3F9" },
  { col: 89, row: 18, fill: "#F1F1F7" },
  { col: 89, row: 16, fill: "#4145F5", opacity: 0.2 },
  { col: 90, row: 19, fill: "#EFEFF6" },
  { col: 90, row: 17, fill: "#F2F2F8" },
  { col: 90, row: 15, fill: "#F4F4FA" },
  { col: 91, row: 18, fill: "#ECECF4" },
  { col: 91, row: 16, fill: "#F0F0F7" },
  { col: 87, row: 14, fill: "#F4F4FA" },
  { col: 88, row: 14, fill: "#F1F1F8" },
  { col: 89, row: 13, fill: "#FF9FD2", opacity: 0.32 },
  { col: 90, row: 13, fill: "#F2F2F8" },
  { col: 91, row: 12, fill: "#EFEFF6" },

  // Gentle upper-left & upper-right outer corner whispers anchoring the full footer height
  { col: 16, row: 18, fill: "#F3F3F9" },
  { col: 17, row: 18, fill: "#EFEFF6" },
  { col: 17, row: 17, fill: "#F4F4FA" },
  { col: 18, row: 19, fill: "#F2F2F8" },
  { col: 19, row: 17, outline: true, fill: "#EAEAF3" },
  { col: 21, row: 19, fill: "#F5F5FA" },
  { col: 98, row: 19, fill: "#F4F4FA" },
  { col: 100, row: 19, fill: "#EFEFF6" },
  { col: 101, row: 19, fill: "#ECECF4" },
  { col: 101, row: 18, fill: "#F2F2F8" },
  { col: 102, row: 18, fill: "#B7E9E1", opacity: 0.5 },
  { col: 103, row: 19, fill: "#F1F1F7" },
  { col: 103, row: 17, fill: "#F4F4FA" },
  { col: 104, row: 18, fill: "#EFEFF6" },
];

function desktopColumnRise(col: number): number {
  if (col <= 15) {
    return 12.2;
  }

  if (col <= 21) {
    return 12.2 - (col - 15) * 0.95;
  }

  if (col <= 27) {
    return 6.5 - (col - 21) * 0.62;
  }

  if (col <= 91) {
    const wave =
      Math.sin((col - 28) * 0.14) * 0.5 + Math.cos((col - 28) * 0.29) * 0.35;

    return 2.45 + wave;
  }

  if (col <= 97) {
    return 2.4 + (col - 91) * 0.68;
  }

  if (col <= 104) {
    return 6.45 + (col - 97) * 0.96;
  }

  return 13.2;
}

function buildDesktopCells(): PixelCell[] {
  const occupied = new Set<string>();
  const cells: PixelCell[] = [];

  for (let row = 0; row < desktopRows; row++) {
    for (let col = 0; col < desktopCols; col++) {
      const key = `${col},${row}`;
      const accent = desktopAccents.get(key);

      if (accent) {
        occupied.add(key);
        cells.push({
          col,
          row,
          fill: accent.fill,
          opacity: accent.opacity,
        });
        continue;
      }

      const maxRise = desktopColumnRise(col);
      const inCenterSpan = col >= 28 && col <= 91;

      if (inCenterSpan && row > 2) {
        continue;
      }

      if (row > maxRise + 1.4) {
        continue;
      }

      const ratio = row / Math.max(maxRise, 1);
      const density =
        row === 0
          ? 0.96
          : row === 1
            ? inCenterSpan
              ? 0.76
              : 0.9
            : row === 2
              ? inCenterSpan
                ? 0.38
                : 0.8
              : Math.max(0, 0.8 - ratio * 0.72);

      const sample = clusterAffinity(col, row, 19);

      if (sample > density) {
        if (
          row >= 2 &&
          row <= maxRise + 0.8 &&
          cellNoise(col, row, 97) < 0.085
        ) {
          occupied.add(key);
          cells.push({
            col,
            row,
            fill: "#E4E4EE",
            outline: true,
          });
        }

        continue;
      }

      const tone = cellNoise(col, row, 41);
      const fill =
        row === 0 && tone < 0.46
          ? "#E4E4EC"
          : row <= 1 && tone < 0.72
            ? "#EBEBF2"
            : row <= 3 && tone < 0.72
              ? "#EFEFF6"
              : "#F3F3F9";

      occupied.add(key);
      cells.push({ col, row, fill });
    }
  }

  // Layer the curated open-middle atmosphere clusters without duplicating bottom/flank cells.
  for (const ambient of desktopMiddleAtmosphere) {
    const key = `${ambient.col},${ambient.row}`;

    if (occupied.has(key)) {
      continue;
    }

    occupied.add(key);
    cells.push({
      col: ambient.col,
      row: ambient.row,
      fill: ambient.fill ?? "#F2F2F8",
      opacity: ambient.opacity,
      outline: ambient.outline,
    });
  }

  return cells;
}

const mobileAccents = new Map<string, AccentSpec>([
  ["10,2", { fill: "#B7E9E1", opacity: 0.72 }],
  ["12,1", { fill: "#FF9FD2", opacity: 0.48 }],
  ["15,0", { fill: "#4145F5", opacity: 0.25 }],
  ["21,1", { fill: "#B7E9E1", opacity: 0.66 }],
  ["29,0", { fill: "#FF9FD2", opacity: 0.44 }],
  ["35,1", { fill: "#B7E9E1", opacity: 0.72 }],
  ["37,2", { fill: "#4145F5", opacity: 0.27 }],
  ["39,1", { fill: "#FF9FD2", opacity: 0.48 }],
]);

// Subtle calm clusters placed specifically in open mobile pockets:
// top-right beside wordmark, right edge of mono label strips, and empty lower-right slot of Open source.
const mobileMiddleAtmosphere: readonly AmbientClusterCell[] = [
  // Upper-right corner atmosphere beside [▪] oddstate (rows 42..48, cols 31..40)
  { col: 33, row: 47, fill: "#F4F4FA" },
  { col: 34, row: 47, fill: "#EFEFF6" },
  { col: 35, row: 47, fill: "#EBEBF3" },
  { col: 36, row: 47, fill: "#EFEFF6" },
  { col: 37, row: 47, fill: "#EAEAF2" },
  { col: 38, row: 47, fill: "#E6E6EF" },
  { col: 39, row: 47, fill: "#EBEBF3" },
  { col: 35, row: 46, outline: true, fill: "#E5E5EF" },
  { col: 36, row: 46, fill: "#B7E9E1", opacity: 0.66 },
  { col: 37, row: 46, fill: "#F1F1F8" },
  { col: 38, row: 46, fill: "#ECECF4" },
  { col: 39, row: 46, fill: "#F0F0F7" },
  { col: 37, row: 45, fill: "#F3F3F9" },
  { col: 38, row: 45, fill: "#4145F5", opacity: 0.24 },
  { col: 39, row: 45, fill: "#EFEFF6" },
  { col: 38, row: 44, fill: "#F4F4FA" },
  { col: 39, row: 44, fill: "#F2F2F8" },

  // Quiet right-margin whispers aligned with the open right side of the Navigate & Developers mono labels
  { col: 36, row: 39, fill: "#F4F4FA" },
  { col: 37, row: 39, fill: "#F0F0F7" },
  { col: 38, row: 39, fill: "#F3F3F9" },
  { col: 38, row: 38, fill: "#F5F5FA" },
  { col: 39, row: 39, outline: true, fill: "#EAEAF3" },

  { col: 35, row: 28, outline: true, fill: "#EAEAF3" },
  { col: 37, row: 28, fill: "#F3F3F9" },
  { col: 38, row: 28, fill: "#EFEFF6" },
  { col: 39, row: 28, fill: "#B7E9E1", opacity: 0.5 },
  { col: 39, row: 27, fill: "#F4F4FA" },

  // Open right-hand pocket inside the Open source band (beside Content standard, rows 11..15, cols 27..39)
  { col: 29, row: 12, fill: "#F4F4FA" },
  { col: 30, row: 12, fill: "#F0F0F7" },
  { col: 31, row: 12, outline: true, fill: "#E8E8F1" },
  { col: 33, row: 13, fill: "#F3F3F9" },
  { col: 34, row: 13, fill: "#EFEFF6" },
  { col: 34, row: 12, fill: "#F2F2F8" },
  { col: 35, row: 12, fill: "#FF9FD2", opacity: 0.36 },
  { col: 36, row: 13, fill: "#F4F4FA" },
  { col: 37, row: 12, fill: "#EFEFF6" },
  { col: 38, row: 12, fill: "#ECECF4" },
  { col: 38, row: 11, fill: "#F2F2F8" },
  { col: 39, row: 13, fill: "#F3F3F9" },
  { col: 39, row: 11, fill: "#B7E9E1", opacity: 0.54 },

  // Quiet right-margin whisper aligned with the open right side of the Open source label
  { col: 36, row: 19, fill: "#F4F4FA" },
  { col: 37, row: 19, fill: "#F1F1F8" },
  { col: 38, row: 19, outline: true, fill: "#EAEAF3" },
];

function mobileColumnRise(col: number): number {
  if (col <= 13) {
    return 4.8 - Math.max(0, col - 8) * 0.45;
  }

  if (col >= 36) {
    return 2.4 + Math.min(5, col - 36) * 0.48;
  }

  const ripple = Math.sin((col - 14) * 0.36) * 0.38;

  return 2.15 + ripple;
}

function buildMobileCells(): PixelCell[] {
  const occupied = new Set<string>();
  const cells: PixelCell[] = [];

  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < mobileCols; col++) {
      const key = `${col},${row}`;
      const accent = mobileAccents.get(key);

      if (accent) {
        occupied.add(key);
        cells.push({
          col,
          row,
          fill: accent.fill,
          opacity: accent.opacity,
        });
        continue;
      }

      const maxRise = mobileColumnRise(col);

      if (row > 4 || row > maxRise + 0.8) {
        continue;
      }

      const ratio = row / Math.max(maxRise, 1);
      const density =
        row === 0 ? 0.96 : row === 1 ? 0.78 : Math.max(0, 0.8 - ratio * 0.74);

      const sample = clusterAffinity(col, row, 73);

      if (sample > density) {
        if (row >= 2 && row <= 3 && cellNoise(col, row, 131) < 0.09) {
          occupied.add(key);
          cells.push({
            col,
            row,
            fill: "#E4E4EE",
            outline: true,
          });
        }

        continue;
      }

      const tone = cellNoise(col, row, 53);
      const fill =
        row === 0 && tone < 0.46
          ? "#E4E4EC"
          : row <= 1 && tone < 0.72
            ? "#EBEBF2"
            : "#F1F1F7";

      occupied.add(key);
      cells.push({ col, row, fill });
    }
  }

  for (const ambient of mobileMiddleAtmosphere) {
    const key = `${ambient.col},${ambient.row}`;

    if (occupied.has(key)) {
      continue;
    }

    occupied.add(key);
    cells.push({
      col: ambient.col,
      row: ambient.row,
      fill: ambient.fill ?? "#F2F2F8",
      opacity: ambient.opacity,
      outline: ambient.outline,
    });
  }

  return cells;
}

const desktopCells = buildDesktopCells();
const mobileCells = buildMobileCells();

/** Calm full-footer digital pixel field anchored densely at the bottom and corners with subtle middle atmosphere. */
export function FooterPixelField() {
  const desktopWidth = desktopCols * desktopPitch;
  const desktopHeight = desktopRows * desktopPitch;
  const mobileWidth = mobileCols * mobilePitch;
  const mobileHeight = mobileRows * mobilePitch;

  return (
    <div className={styles.pixelField} data-reveal-item="" aria-hidden="true">
      <svg
        className={styles.pixelDesktop}
        width={desktopWidth}
        height={desktopHeight}
        viewBox={`0 0 ${desktopWidth} ${desktopHeight}`}
        fill="none"
      >
        {desktopCells.map((cell) => {
          const x = cell.col * desktopPitch + 1;
          const y = desktopHeight - (cell.row + 1) * desktopPitch + 1;

          if (cell.outline) {
            return (
              <rect
                key={`d-${cell.col}-${cell.row}`}
                x={x + 0.5}
                y={y + 0.5}
                width={desktopSize - 1}
                height={desktopSize - 1}
                rx="1.5"
                stroke={cell.fill}
                strokeWidth="1"
              />
            );
          }

          return (
            <rect
              key={`d-${cell.col}-${cell.row}`}
              x={x}
              y={y}
              width={desktopSize}
              height={desktopSize}
              rx="1.5"
              fill={cell.fill}
              opacity={cell.opacity}
            />
          );
        })}
      </svg>

      {/* Full-height mobile digital field tailored to narrow footer geometry */}
      <svg
        className={styles.pixelMobile}
        width={mobileWidth}
        height={mobileHeight}
        viewBox={`0 0 ${mobileWidth} ${mobileHeight}`}
        fill="none"
      >
        {mobileCells.map((cell) => {
          const x = cell.col * mobilePitch + 1;
          const y = mobileHeight - (cell.row + 1) * mobilePitch + 1;

          if (cell.outline) {
            return (
              <rect
                key={`m-${cell.col}-${cell.row}`}
                x={x + 0.5}
                y={y + 0.5}
                width={mobileSize - 1}
                height={mobileSize - 1}
                rx="1.2"
                stroke={cell.fill}
                strokeWidth="1"
              />
            );
          }

          return (
            <rect
              key={`m-${cell.col}-${cell.row}`}
              x={x}
              y={y}
              width={mobileSize}
              height={mobileSize}
              rx="1.2"
              fill={cell.fill}
              opacity={cell.opacity}
            />
          );
        })}
      </svg>
    </div>
  );
}

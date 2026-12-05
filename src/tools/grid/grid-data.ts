export type GridMode = "fixed" | "auto";
export type GridAlign = "stretch" | "start" | "center" | "end";

export interface GridSettings {
  mode: GridMode;
  columns: number;
  minColumn: number;
  gap: number;
  rowHeight: number;
  align: GridAlign;
}

export const GRID_LIMITS = {
  columns: [1, 12] as const,
  minColumn: [120, 320] as const,
  gap: [0, 64] as const,
  rowHeight: [64, 240] as const,
};

export const DEFAULT_GRID: GridSettings = {
  mode: "fixed",
  columns: 3,
  minColumn: 200,
  gap: 20,
  rowHeight: 150,
  align: "stretch",
};

export interface GridPreset {
  id: string;
  labelKey: string;
  settings: GridSettings;
}

export const GRID_PRESETS: GridPreset[] = [
  {
    id: "columns",
    labelKey: "grid.presetColumns",
    settings: {
      mode: "fixed",
      columns: 12,
      minColumn: 200,
      gap: 16,
      rowHeight: 96,
      align: "stretch",
    },
  },
  {
    id: "cards",
    labelKey: "grid.presetCards",
    settings: {
      mode: "fixed",
      columns: 3,
      minColumn: 200,
      gap: 24,
      rowHeight: 180,
      align: "stretch",
    },
  },
  {
    id: "auto",
    labelKey: "grid.presetAuto",
    settings: {
      mode: "auto",
      columns: 3,
      minColumn: 200,
      gap: 20,
      rowHeight: 160,
      align: "stretch",
    },
  },
];

export const GRID_ALIGNS: GridAlign[] = ["stretch", "start", "center", "end"];

export function clampGridSettings(settings: GridSettings): GridSettings {
  const align = GRID_ALIGNS.includes(settings.align)
    ? settings.align
    : DEFAULT_GRID.align;

  return {
    mode: settings.mode === "auto" ? "auto" : "fixed",
    columns: Math.min(
      GRID_LIMITS.columns[1],
      Math.max(GRID_LIMITS.columns[0], Math.round(settings.columns)),
    ),
    minColumn: Math.min(
      GRID_LIMITS.minColumn[1],
      Math.max(GRID_LIMITS.minColumn[0], Math.round(settings.minColumn)),
    ),
    gap: Math.min(
      GRID_LIMITS.gap[1],
      Math.max(GRID_LIMITS.gap[0], Math.round(settings.gap)),
    ),
    rowHeight: Math.min(
      GRID_LIMITS.rowHeight[1],
      Math.max(GRID_LIMITS.rowHeight[0], Math.round(settings.rowHeight)),
    ),
    align,
  };
}

function readNumber(
  params: URLSearchParams,
  key: string,
  fallback: number,
): number {
  const raw = params.get(key);
  if (raw === null) {
    return fallback;
  }
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

export function parseGridSettings(params: URLSearchParams): GridSettings {
  const alignRaw = params.get("align") ?? DEFAULT_GRID.align;
  const align = GRID_ALIGNS.includes(alignRaw as GridAlign)
    ? (alignRaw as GridAlign)
    : DEFAULT_GRID.align;

  return clampGridSettings({
    mode: params.get("mode") === "auto" ? "auto" : "fixed",
    columns: readNumber(params, "cols", DEFAULT_GRID.columns),
    minColumn: readNumber(params, "min", DEFAULT_GRID.minColumn),
    gap: readNumber(params, "gap", DEFAULT_GRID.gap),
    rowHeight: readNumber(params, "row", DEFAULT_GRID.rowHeight),
    align,
  });
}

export function serializeGridSettings(settings: GridSettings): string {
  return [
    `mode=${settings.mode}`,
    `cols=${settings.columns}`,
    `min=${settings.minColumn}`,
    `gap=${settings.gap}`,
    `row=${settings.rowHeight}`,
    `align=${settings.align}`,
  ].join("&");
}

export function gridTemplate(settings: GridSettings): string {
  return settings.mode === "auto"
    ? `repeat(auto-fit, minmax(${settings.minColumn}px, 1fr))`
    : `repeat(${settings.columns}, minmax(0, 1fr))`;
}

export function generateGridCss(settings: GridSettings): string {
  return `/* Generated with susa~ */\n.grid {\n  display: grid;\n  grid-template-columns: ${gridTemplate(settings)};\n  gap: ${settings.gap}px;\n  grid-auto-rows: ${settings.rowHeight}px;\n  align-items: ${settings.align};\n}`;
}

export function generateGridTailwind(settings: GridSettings): string {
  const columns =
    settings.mode === "auto"
      ? `grid-cols-[repeat(auto-fit,minmax(${settings.minColumn}px,1fr))]`
      : `grid-cols-${settings.columns}`;

  return `<div class="grid ${columns} gap-[${settings.gap}px] auto-rows-[${settings.rowHeight}px] items-${settings.align}">\n  <!-- 12 cells -->\n</div>`;
}

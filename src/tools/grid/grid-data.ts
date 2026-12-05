export type GridMode = "fixed" | "auto" | "custom";
export type GridAlign = "stretch" | "start" | "center" | "end";

export interface GridSettings {
  mode: GridMode;
  columns: number;
  minColumn: number;
  customColumns: string;
  gap: number;
  rowHeight: number;
  align: GridAlign;
}

export const CUSTOM_COLUMN_EXAMPLES = [
  "1fr 2fr",
  "280px minmax(0, 1fr)",
  "repeat(2, 1fr) 2fr",
];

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
  customColumns: "1fr 2fr",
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
      customColumns: "1fr 2fr",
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
      customColumns: "1fr 2fr",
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
      customColumns: "1fr 2fr",
      gap: 20,
      rowHeight: 160,
      align: "stretch",
    },
  },
  {
    id: "sidebar",
    labelKey: "grid.presetSidebar",
    settings: {
      mode: "custom",
      columns: 3,
      minColumn: 200,
      customColumns: "280px minmax(0, 1fr)",
      gap: 24,
      rowHeight: 120,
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
    mode:
      settings.mode === "auto" || settings.mode === "custom"
        ? settings.mode
        : "fixed",
    columns: Math.min(
      GRID_LIMITS.columns[1],
      Math.max(GRID_LIMITS.columns[0], Math.round(settings.columns)),
    ),
    minColumn: Math.min(
      GRID_LIMITS.minColumn[1],
      Math.max(GRID_LIMITS.minColumn[0], Math.round(settings.minColumn)),
    ),
    customColumns: String(settings.customColumns ?? "").slice(0, 120),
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

  const modeParam = params.get("mode");
  const mode: GridMode =
    modeParam === "auto" || modeParam === "custom" ? modeParam : "fixed";

  return clampGridSettings({
    mode,
    columns: readNumber(params, "cols", DEFAULT_GRID.columns),
    minColumn: readNumber(params, "min", DEFAULT_GRID.minColumn),
    customColumns: params.get("template") ?? DEFAULT_GRID.customColumns,
    gap: readNumber(params, "gap", DEFAULT_GRID.gap),
    rowHeight: readNumber(params, "row", DEFAULT_GRID.rowHeight),
    align,
  });
}

export function serializeGridSettings(settings: GridSettings): string {
  const params = new URLSearchParams();
  params.set("mode", settings.mode);
  params.set("cols", String(settings.columns));
  params.set("min", String(settings.minColumn));
  params.set("template", settings.customColumns);
  params.set("gap", String(settings.gap));
  params.set("row", String(settings.rowHeight));
  params.set("align", settings.align);
  return params.toString();
}

export function gridTemplate(settings: GridSettings): string {
  if (settings.mode === "custom") {
    return settings.customColumns.trim() || DEFAULT_GRID.customColumns;
  }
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
      : settings.mode === "custom"
        ? `grid-cols-[${gridTemplate(settings).replace(/\s+/g, "_")}]`
        : `grid-cols-${settings.columns}`;

  return `<div class="grid ${columns} gap-[${settings.gap}px] auto-rows-[${settings.rowHeight}px] items-${settings.align}">\n  <!-- 12 cells -->\n</div>`;
}

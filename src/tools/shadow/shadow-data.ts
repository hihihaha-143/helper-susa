export interface ShadowLayer {
  id: string;
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

export type ShadowLayerDraft = Omit<ShadowLayer, "id">;

export interface ShadowPreset {
  id: "elevation" | "soft" | "lifted" | "focus" | "inset" | "glow";
  labelKey: string;
  layers: ShadowLayerDraft[];
}

export const MAX_LAYERS = 6;

export const SHADOW_LIMITS = {
  x: [-64, 64],
  y: [-64, 64],
  blur: [0, 120],
  spread: [-40, 60],
  opacity: [0, 100],
} as const;

export const PRESETS: ShadowPreset[] = [
  {
    id: "elevation",
    labelKey: "shadow.presetElevation",
    layers: [
      {
        x: 0,
        y: 1,
        blur: 2,
        spread: 0,
        color: "#3B1F3A",
        opacity: 8,
        inset: false,
      },
      {
        x: 0,
        y: 12,
        blur: 32,
        spread: -8,
        color: "#3B1F3A",
        opacity: 18,
        inset: false,
      },
    ],
  },
  {
    id: "soft",
    labelKey: "shadow.presetSoft",
    layers: [
      {
        x: 0,
        y: 2,
        blur: 6,
        spread: 0,
        color: "#3B1F3A",
        opacity: 5,
        inset: false,
      },
      {
        x: 0,
        y: 18,
        blur: 48,
        spread: -12,
        color: "#3B1F3A",
        opacity: 14,
        inset: false,
      },
    ],
  },
  {
    id: "lifted",
    labelKey: "shadow.presetLifted",
    layers: [
      {
        x: 0,
        y: 1,
        blur: 1,
        spread: 0,
        color: "#3B1F3A",
        opacity: 6,
        inset: false,
      },
      {
        x: 0,
        y: 8,
        blur: 16,
        spread: -4,
        color: "#3B1F3A",
        opacity: 12,
        inset: false,
      },
      {
        x: 0,
        y: 30,
        blur: 60,
        spread: -20,
        color: "#3B1F3A",
        opacity: 20,
        inset: false,
      },
    ],
  },
  {
    id: "focus",
    labelKey: "shadow.presetFocus",
    layers: [
      {
        x: 0,
        y: 0,
        blur: 0,
        spread: 2,
        color: "#3B1F3A",
        opacity: 100,
        inset: false,
      },
      {
        x: 0,
        y: 0,
        blur: 0,
        spread: 5,
        color: "#3B1F3A",
        opacity: 18,
        inset: false,
      },
    ],
  },
  {
    id: "inset",
    labelKey: "shadow.presetInset",
    layers: [
      {
        x: 0,
        y: 2,
        blur: 4,
        spread: 0,
        color: "#3B1F3A",
        opacity: 10,
        inset: true,
      },
      {
        x: 0,
        y: 8,
        blur: 20,
        spread: -6,
        color: "#3B1F3A",
        opacity: 14,
        inset: true,
      },
    ],
  },
  {
    id: "glow",
    labelKey: "shadow.presetGlow",
    layers: [
      {
        x: 0,
        y: 0,
        blur: 24,
        spread: 0,
        color: "#7C4A70",
        opacity: 35,
        inset: false,
      },
      {
        x: 0,
        y: 0,
        blur: 64,
        spread: 8,
        color: "#3B1F3A",
        opacity: 18,
        inset: false,
      },
    ],
  },
];

export const DEFAULT_PRESET = PRESETS[0] as ShadowPreset;

let layerSequence = 0;

export function nextLayerId(): string {
  layerSequence += 1;
  return `shadow-layer-${layerSequence}`;
}

export function createPresetLayers(preset: ShadowPreset): ShadowLayer[] {
  return preset.layers.map((layer) => ({ ...layer, id: nextLayerId() }));
}

export function createDefaultLayers(): ShadowLayer[] {
  return createPresetLayers(DEFAULT_PRESET);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function normalizeHex(input: string): string | null {
  const clean = input.trim().replace(/^#/, "");

  if (/^[0-9a-f]{3}$/i.test(clean)) {
    return `#${clean
      .split("")
      .map((char) => char + char)
      .join("")
      .toUpperCase()}`;
  }

  if (/^[0-9a-f]{6}$/i.test(clean)) {
    return `#${clean.toUpperCase()}`;
  }

  return null;
}

export function hexToRgb(hex: string) {
  const normalized = normalizeHex(hex);
  if (!normalized) {
    return null;
  }

  const value = normalized.slice(1);
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
}

export function formatAlpha(opacity: number): string {
  const alpha = Math.round(clamp(opacity, 0, 100)) / 100;
  if (alpha === 1) {
    return "1";
  }
  return alpha.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

export function layerToCss(layer: ShadowLayer): string {
  const rgb = hexToRgb(layer.color) ?? { r: 59, g: 31, b: 58 };
  const inset = layer.inset ? "inset " : "";
  return `${inset}${layer.x}px ${layer.y}px ${layer.blur}px ${layer.spread}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${formatAlpha(layer.opacity)})`;
}

export function layersToCssValue(layers: ShadowLayer[]): string {
  return layers.map(layerToCss).join(", ");
}

export function generateCss(layers: ShadowLayer[]): string {
  const shadowLines = layers
    .map(
      (layer, index) =>
        `    ${layerToCss(layer)}${index === layers.length - 1 ? ";" : ","}`,
    )
    .join("\n");

  return `/* Generated with susa~ */\n.shadow-susa {\n  box-shadow:\n${shadowLines}\n}`;
}

export function generateTailwind(layers: ShadowLayer[]): string {
  return `// tailwind.config.ts\nimport type { Config } from "tailwindcss";\n\nexport default {\n  theme: {\n    extend: {\n      boxShadow: {\n        susa: "${layersToCssValue(layers)}",\n      },\n    },\n  },\n} satisfies Config;\n\n// <div className="shadow-susa" />`;
}

export function generateVariables(layers: ShadowLayer[]): string {
  const shadowLines = layers
    .map(
      (layer, index) =>
        `    ${layerToCss(layer)}${index === layers.length - 1 ? ";" : ","}`,
    )
    .join("\n");

  return `:root {\n  --shadow-susa:\n${shadowLines}\n}\n\n.shadow-susa {\n  box-shadow: var(--shadow-susa);\n}`;
}

export function serializeLayers(layers: ShadowLayer[]): string {
  return layers
    .map((layer) =>
      [
        layer.x,
        layer.y,
        layer.blur,
        layer.spread,
        layer.color.replace("#", "").toLowerCase(),
        Math.round(layer.opacity),
        layer.inset ? 1 : 0,
      ].join("."),
    )
    .join("_");
}

export function serializePresetLayers(layers: ShadowLayerDraft[]): string {
  return layers
    .map((layer) =>
      [
        layer.x,
        layer.y,
        layer.blur,
        layer.spread,
        layer.color.replace("#", "").toLowerCase(),
        Math.round(layer.opacity),
        layer.inset ? 1 : 0,
      ].join("."),
    )
    .join("_");
}

export function parseLayers(value: string | null): ShadowLayer[] | null {
  if (!value) {
    return null;
  }

  const encodedLayers = value.split("_");
  if (encodedLayers.length === 0 || encodedLayers.length > MAX_LAYERS) {
    return null;
  }

  const parsed: ShadowLayer[] = [];

  for (const encodedLayer of encodedLayers) {
    const parts = encodedLayer.split(".");
    if (parts.length !== 7) {
      return null;
    }

    const x = Number(parts[0]);
    const y = Number(parts[1]);
    const blur = Number(parts[2]);
    const spread = Number(parts[3]);
    const rawColor = parts[4] ?? "";
    const opacity = Number(parts[5]);
    const inset = parts[6];

    if (
      [x, y, blur, spread, opacity].some(
        (number) => !Number.isFinite(number),
      ) ||
      !/^[0-9a-f]{6}$/i.test(rawColor) ||
      (inset !== "0" && inset !== "1")
    ) {
      return null;
    }

    parsed.push({
      id: nextLayerId(),
      x: Math.round(clamp(x, SHADOW_LIMITS.x[0], SHADOW_LIMITS.x[1])),
      y: Math.round(clamp(y, SHADOW_LIMITS.y[0], SHADOW_LIMITS.y[1])),
      blur: Math.round(
        clamp(blur, SHADOW_LIMITS.blur[0], SHADOW_LIMITS.blur[1]),
      ),
      spread: Math.round(
        clamp(spread, SHADOW_LIMITS.spread[0], SHADOW_LIMITS.spread[1]),
      ),
      color: `#${rawColor.toUpperCase()}`,
      opacity: Math.round(
        clamp(opacity, SHADOW_LIMITS.opacity[0], SHADOW_LIMITS.opacity[1]),
      ),
      inset: inset === "1",
    });
  }

  return parsed;
}

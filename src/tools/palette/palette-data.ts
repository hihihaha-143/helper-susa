import { hexToRgb, normalizeHex, rgbToHex } from "@/lib/color";

export type Harmony =
  "shades" | "analogous" | "complementary" | "triadic" | "split";

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface HarmonyOption {
  id: Harmony;
  labelKey: string;
}

export const HARMONY_OPTIONS: HarmonyOption[] = [
  { id: "shades", labelKey: "palette.shades" },
  { id: "analogous", labelKey: "palette.analogous" },
  { id: "complementary", labelKey: "palette.complementary" },
  { id: "triadic", labelKey: "palette.triadic" },
  { id: "split", labelKey: "palette.split" },
];

export const DEFAULT_PALETTE = {
  base: "#3B1F3A",
  harmony: "analogous" as Harmony,
};

export const PALETTE_LIMITS = {
  hue: [0, 360] as const,
  saturation: [0, 100] as const,
  lightness: [0, 100] as const,
};

export function isHarmony(value: string | null): value is Harmony {
  return HARMONY_OPTIONS.some((option) => option.id === value);
}

export function hexToHsl(hex: string): HSL | null {
  const rgb = hexToRgb(hex);
  if (!rgb) {
    return null;
  }

  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = (max + min) / 2;

  let hue = 0;
  if (delta !== 0) {
    if (max === r) {
      hue = ((g - b) / delta) % 6;
    } else if (max === g) {
      hue = (b - r) / delta + 2;
    } else {
      hue = (r - g) / delta + 4;
    }
    hue *= 60;
    if (hue < 0) {
      hue += 360;
    }
  }

  const saturation =
    delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));

  return {
    h: Math.round(hue),
    s: Math.round(saturation * 100),
    l: Math.round(lightness * 100),
  };
}

export function hslToHex({ h, s, l }: HSL): string {
  const saturation = Math.min(100, Math.max(0, s)) / 100;
  const lightness = Math.min(100, Math.max(0, l)) / 100;
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const hue = ((h % 360) + 360) % 360;
  const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lightness - chroma / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (hue < 60) {
    r = chroma;
    g = x;
  } else if (hue < 120) {
    r = x;
    g = chroma;
  } else if (hue < 180) {
    g = chroma;
    b = x;
  } else if (hue < 240) {
    g = x;
    b = chroma;
  } else if (hue < 300) {
    r = x;
    b = chroma;
  } else {
    r = chroma;
    b = x;
  }

  return rgbToHex({
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  });
}

interface SchemeStop {
  hueOffset: number;
  lightness: number;
}

const SCHEMES: Record<Exclude<Harmony, "shades">, SchemeStop[]> = {
  analogous: [
    { hueOffset: -20, lightness: 84 },
    { hueOffset: 20, lightness: 66 },
    { hueOffset: -32, lightness: 92 },
    { hueOffset: 32, lightness: 42 },
  ],
  complementary: [
    { hueOffset: 180, lightness: 54 },
    { hueOffset: 0, lightness: 86 },
    { hueOffset: 180, lightness: 34 },
    { hueOffset: 0, lightness: 22 },
  ],
  triadic: [
    { hueOffset: 120, lightness: 54 },
    { hueOffset: 240, lightness: 38 },
    { hueOffset: 0, lightness: 86 },
    { hueOffset: 120, lightness: 24 },
  ],
  split: [
    { hueOffset: 150, lightness: 54 },
    { hueOffset: 210, lightness: 38 },
    { hueOffset: 0, lightness: 86 },
    { hueOffset: 210, lightness: 24 },
  ],
};

const SHADE_LIGHTNESS = [92, 78, 64, 50, 36, 22];

export function generatePalette(base: string, harmony: Harmony): string[] {
  const hsl = hexToHsl(base);
  if (!hsl) {
    return [];
  }

  if (harmony === "shades") {
    return SHADE_LIGHTNESS.map((lightness) =>
      hslToHex({
        h: hsl.h,
        s: Math.max(
          18,
          Math.min(100, hsl.s - Math.abs(lightness - hsl.l) * 0.15),
        ),
        l: lightness,
      }),
    );
  }

  const variants = SCHEMES[harmony].map((stop) =>
    hslToHex({
      h: hsl.h + stop.hueOffset,
      s: Math.max(12, hsl.s * (stop.lightness > 82 ? 0.78 : 1)),
      l: stop.lightness,
    }),
  );

  return [normalizeHex(base) ?? hslToHex(hsl), ...variants];
}

export function generatePaletteCss(colors: string[]): string {
  const lines = colors
    .map((color, index) => `  --palette-${index + 1}: ${color};`)
    .join("\n");

  return `/* Generated with susa~ */\n:root {\n${lines}\n}`;
}

export function generatePaletteTailwind(colors: string[]): string {
  const entries = colors
    .map((color, index) => `        ${index + 1}: "${color}",`)
    .join("\n");

  return `// tailwind.config.ts\nimport type { Config } from "tailwindcss";\n\nexport default {\n  theme: {\n    extend: {\n      colors: {\n        palette: {\n${entries}\n        },\n      },\n    },\n  },\n} satisfies Config;`;
}

export function generatePaletteJson(colors: string[]): string {
  return JSON.stringify({ palette: colors }, null, 2);
}

export function serializePalette(base: string, harmony: Harmony): string {
  return `base=${normalizeHex(base) ?? DEFAULT_PALETTE.base}&harmony=${harmony}`;
}

export function parsePalette(params: URLSearchParams): {
  base: string;
  harmony: Harmony;
} {
  const base = normalizeHex(params.get("base") ?? "") ?? DEFAULT_PALETTE.base;
  const harmonyRaw = params.get("harmony");
  return {
    base,
    harmony: isHarmony(harmonyRaw) ? harmonyRaw : DEFAULT_PALETTE.harmony,
  };
}

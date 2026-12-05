import { normalizeHex } from "@/lib/color";
import { hexToHsl, hslToHex } from "@/tools/palette/palette-data";

export interface Shade {
  label: number;
  hex: string;
}

export const SHADE_LABELS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];

const SHADE_LIGHTNESS = [97, 93, 87, 79, 70, 60, 50, 40, 30, 20];

export const DEFAULT_SHADE_BASE = "#3B1F3A";

export function generateShades(base: string): Shade[] {
  const hsl = hexToHsl(base);
  if (!hsl) {
    return [];
  }

  return SHADE_LABELS.map((label, index) => {
    const lightness = SHADE_LIGHTNESS[index] ?? 50;
    const saturationFactor =
      lightness >= 80
        ? 0.72
        : lightness >= 60
          ? 0.86
          : lightness <= 30
            ? 1.05
            : 1;

    return {
      label,
      hex: hslToHex({
        h: hsl.h,
        s: Math.min(100, hsl.s * saturationFactor),
        l: lightness,
      }),
    };
  });
}

export function generateShadesCss(shades: Shade[]): string {
  const lines = shades
    .map((shade) => `  --brand-${shade.label}: ${shade.hex};`)
    .join("\n");

  return `/* Generated with susa~ */\n:root {\n${lines}\n}`;
}

export function generateShadesTailwind(shades: Shade[]): string {
  const entries = shades
    .map((shade) => `        ${shade.label}: "${shade.hex}",`)
    .join("\n");

  return `// tailwind.config.ts\nimport type { Config } from "tailwindcss";\n\nexport default {\n  theme: {\n    extend: {\n      colors: {\n        brand: {\n${entries}\n        },\n      },\n    },\n  },\n} satisfies Config;`;
}

export function generateShadesJson(shades: Shade[]): string {
  return JSON.stringify(
    {
      brand: Object.fromEntries(
        shades.map((shade) => [String(shade.label), shade.hex]),
      ),
    },
    null,
    2,
  );
}

export function serializeShades(base: string): string {
  return new URLSearchParams({
    base: normalizeHex(base) ?? DEFAULT_SHADE_BASE,
  }).toString();
}

export function parseShades(params: URLSearchParams): string {
  return normalizeHex(params.get("base") ?? "") ?? DEFAULT_SHADE_BASE;
}

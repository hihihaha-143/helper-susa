import { getContrastResult, normalizeHex } from "@/lib/color";
import { hexToHsl, hslToHex } from "@/tools/palette/palette-data";

export type MobileVariant = "soft" | "vivid" | "mono";
export type MobileTheme = "light" | "dark";

export interface MobilePalette {
  primary: string;
  onPrimary: string;
  accent: string;
  onAccent: string;
  background: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
}

export const MOBILE_VARIANTS: MobileVariant[] = ["soft", "vivid", "mono"];
export const MOBILE_THEMES: MobileTheme[] = ["light", "dark"];

export const DEFAULT_MOBILE_SETTINGS = {
  base: "#3B1F3A",
  variant: "soft" as MobileVariant,
  mode: "light" as MobileTheme,
};

export const MOBILE_ROLE_KEYS: Array<{
  key: keyof MobilePalette;
  labelKey: string;
}> = [
  { key: "primary", labelKey: "mobilePalette.rolePrimary" },
  { key: "onPrimary", labelKey: "mobilePalette.roleOnPrimary" },
  { key: "accent", labelKey: "mobilePalette.roleAccent" },
  { key: "onAccent", labelKey: "mobilePalette.roleOnAccent" },
  { key: "background", labelKey: "mobilePalette.roleBackground" },
  { key: "surface", labelKey: "mobilePalette.roleSurface" },
  { key: "text", labelKey: "mobilePalette.roleText" },
  { key: "muted", labelKey: "mobilePalette.roleMuted" },
  { key: "border", labelKey: "mobilePalette.roleBorder" },
];

function readableText(background: string): string {
  const white = getContrastResult("#FFFFFF", background).ratio;
  const black = getContrastResult("#111111", background).ratio;
  return white >= black ? "#FFFFFF" : "#111111";
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function generateMobilePalette(
  base: string,
  variant: MobileVariant,
  mode: MobileTheme,
): MobilePalette {
  const hsl = hexToHsl(base) ?? { h: 300, s: 30, l: 17 };
  const factor = variant === "vivid" ? 0.3 : variant === "mono" ? 0.06 : 0.18;
  const accentOffset = variant === "vivid" ? 210 : variant === "mono" ? 0 : 150;
  const accentSaturation =
    variant === "vivid" ? 82 : variant === "mono" ? 12 : 52;

  if (mode === "light") {
    const primary =
      normalizeHex(base) ?? hslToHex({ h: hsl.h, s: hsl.s, l: hsl.l });
    const accent = hslToHex({
      h: hsl.h + accentOffset,
      s: accentSaturation,
      l: variant === "vivid" ? 44 : 42,
    });

    return {
      primary,
      onPrimary: readableText(primary),
      accent,
      onAccent: readableText(accent),
      background: hslToHex({
        h: hsl.h,
        s: hsl.s * factor,
        l: variant === "vivid" ? 95 : 97,
      }),
      surface: hslToHex({
        h: hsl.h,
        s: hsl.s * factor * 0.7,
        l: 100,
      }),
      text: hslToHex({ h: hsl.h, s: hsl.s * 0.18, l: 14 }),
      muted: hslToHex({ h: hsl.h, s: hsl.s * 0.1, l: 42 }),
      border: hslToHex({ h: hsl.h, s: hsl.s * 0.2, l: 90 }),
    };
  }

  const primary = hslToHex({
    h: hsl.h,
    s: Math.max(24, hsl.s),
    l: clamp(hsl.l, 55, 72),
  });
  const accent = hslToHex({
    h: hsl.h + accentOffset,
    s: accentSaturation,
    l: 66,
  });

  return {
    primary,
    onPrimary: readableText(primary),
    accent,
    onAccent: readableText(accent),
    background: hslToHex({
      h: hsl.h,
      s: hsl.s * factor,
      l: variant === "vivid" ? 6 : 8,
    }),
    surface: hslToHex({
      h: hsl.h,
      s: hsl.s * factor * 0.7,
      l: 13,
    }),
    text: hslToHex({ h: hsl.h, s: hsl.s * 0.08, l: 96 }),
    muted: hslToHex({ h: hsl.h, s: hsl.s * 0.08, l: 68 }),
    border: hslToHex({ h: hsl.h, s: hsl.s * 0.14, l: 24 }),
  };
}

export function paletteToCss(palette: MobilePalette): string {
  const lines = MOBILE_ROLE_KEYS.map(
    ({ key }) => `  --app-${key}: ${palette[key]};`,
  ).join("\n");

  return `/* Generated with susa~ */\n:root {\n${lines}\n}`;
}

export function paletteToTailwind(palette: MobilePalette): string {
  const entries = MOBILE_ROLE_KEYS.map(
    ({ key }) => `        ${key}: "${palette[key]}",`,
  ).join("\n");

  return `// tailwind.config.ts\nimport type { Config } from "tailwindcss";\n\nexport default {\n  theme: {\n    extend: {\n      colors: {\n        app: {\n${entries}\n        },\n      },\n    },\n  },\n} satisfies Config;`;
}

export function paletteToJson(palette: MobilePalette): string {
  return JSON.stringify(palette, null, 2);
}

export function serializeMobilePalette(
  base: string,
  variant: MobileVariant,
  mode: MobileTheme,
): string {
  const params = new URLSearchParams();
  params.set("base", normalizeHex(base) ?? DEFAULT_MOBILE_SETTINGS.base);
  params.set("variant", variant);
  params.set("mode", mode);
  return params.toString();
}

export function parseMobilePalette(params: URLSearchParams): {
  base: string;
  variant: MobileVariant;
  mode: MobileTheme;
} {
  const variantParam = params.get("variant");
  const modeParam = params.get("mode");

  return {
    base:
      normalizeHex(params.get("base") ?? "") ?? DEFAULT_MOBILE_SETTINGS.base,
    variant: MOBILE_VARIANTS.includes(variantParam as MobileVariant)
      ? (variantParam as MobileVariant)
      : DEFAULT_MOBILE_SETTINGS.variant,
    mode: MOBILE_THEMES.includes(modeParam as MobileTheme)
      ? (modeParam as MobileTheme)
      : DEFAULT_MOBILE_SETTINGS.mode,
  };
}

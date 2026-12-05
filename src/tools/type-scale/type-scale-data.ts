export type TypeTokenKey =
  "caption" | "body" | "h4" | "h3" | "h2" | "h1" | "display";

export interface TypeTokenDefinition {
  key: TypeTokenKey;
  exponent: number;
  labelKey: string;
}

export interface TypeScaleSettings {
  baseSize: number;
  ratio: number;
  bodyLineHeight: number;
  fluid: boolean;
  minViewport: number;
  maxViewport: number;
  minBase: number;
  maxBase: number;
}

export interface TypeScaleToken {
  key: TypeTokenKey;
  exponent: number;
  labelKey: string;
  minPx: number;
  maxPx: number;
  cssSize: string;
  lineHeight: number;
}

export interface RatioOption {
  value: number;
  labelKey: string;
}

export const TYPE_TOKENS: TypeTokenDefinition[] = [
  { key: "display", exponent: 5, labelKey: "typeScale.tokenDisplay" },
  { key: "h1", exponent: 4, labelKey: "typeScale.tokenH1" },
  { key: "h2", exponent: 3, labelKey: "typeScale.tokenH2" },
  { key: "h3", exponent: 2, labelKey: "typeScale.tokenH3" },
  { key: "h4", exponent: 1, labelKey: "typeScale.tokenH4" },
  { key: "body", exponent: 0, labelKey: "typeScale.tokenBody" },
  { key: "caption", exponent: -1, labelKey: "typeScale.tokenCaption" },
];

export const RATIO_OPTIONS: RatioOption[] = [
  { value: 1.125, labelKey: "typeScale.ratioMinorSecond" },
  { value: 1.2, labelKey: "typeScale.ratioMajorSecond" },
  { value: 1.25, labelKey: "typeScale.ratioMinorThird" },
  { value: 1.333, labelKey: "typeScale.ratioMajorThird" },
  { value: 1.414, labelKey: "typeScale.ratioPerfectFourth" },
  { value: 1.5, labelKey: "typeScale.ratioAugmentedFourth" },
  { value: 1.618, labelKey: "typeScale.ratioPerfectFifth" },
];

export const DEFAULT_SETTINGS: TypeScaleSettings = {
  baseSize: 16,
  ratio: 1.25,
  bodyLineHeight: 1.5,
  fluid: false,
  minViewport: 320,
  maxViewport: 1440,
  minBase: 16,
  maxBase: 20,
};

export const TYPE_SCALE_LIMITS = {
  baseSize: [12, 24] as const,
  lineHeight: [1.25, 1.8] as const,
  minViewport: [320, 960] as const,
  maxViewport: [1024, 1920] as const,
  minBase: [12, 24] as const,
  maxBase: [14, 32] as const,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function round(value: number, precision = 2): number {
  const multiplier = 10 ** precision;
  return Math.round(value * multiplier) / multiplier;
}

function formatRem(px: number): string {
  return `${round(px / 16, 3)}rem`;
}

function isSupportedRatio(value: number): boolean {
  return RATIO_OPTIONS.some(
    (option) => Math.abs(option.value - value) < 0.0001,
  );
}

export function clampSettings(settings: TypeScaleSettings): TypeScaleSettings {
  const minViewport = Math.round(
    clamp(
      settings.minViewport,
      TYPE_SCALE_LIMITS.minViewport[0],
      TYPE_SCALE_LIMITS.minViewport[1],
    ),
  );
  const maxViewport = Math.round(
    clamp(
      Math.max(settings.maxViewport, 1024),
      Math.max(TYPE_SCALE_LIMITS.maxViewport[0], minViewport + 1),
      TYPE_SCALE_LIMITS.maxViewport[1],
    ),
  );
  const minBase = round(
    clamp(
      settings.minBase,
      TYPE_SCALE_LIMITS.minBase[0],
      TYPE_SCALE_LIMITS.minBase[1],
    ),
  );
  const maxBase = round(
    clamp(
      Math.max(settings.maxBase, minBase + 1, TYPE_SCALE_LIMITS.minBase[0]),
      minBase + 1,
      TYPE_SCALE_LIMITS.maxBase[1],
    ),
  );

  return {
    baseSize: round(
      clamp(
        settings.baseSize,
        TYPE_SCALE_LIMITS.baseSize[0],
        TYPE_SCALE_LIMITS.baseSize[1],
      ),
    ),
    ratio: isSupportedRatio(settings.ratio)
      ? settings.ratio
      : DEFAULT_SETTINGS.ratio,
    bodyLineHeight: round(
      clamp(
        settings.bodyLineHeight,
        TYPE_SCALE_LIMITS.lineHeight[0],
        TYPE_SCALE_LIMITS.lineHeight[1],
      ),
      2,
    ),
    fluid: Boolean(settings.fluid),
    minViewport,
    maxViewport,
    minBase: Math.min(minBase, maxBase - 1),
    maxBase,
  };
}

export function getTokenLineHeight(
  exponent: number,
  bodyLineHeight: number,
): number {
  if (exponent >= 4) {
    return round(Math.max(1.02, bodyLineHeight - 0.4), 2);
  }
  if (exponent >= 2) {
    return round(Math.max(1.08, bodyLineHeight - 0.3), 2);
  }
  if (exponent === 1) {
    return round(Math.max(1.15, bodyLineHeight - 0.2), 2);
  }
  return round(bodyLineHeight, 2);
}

function fluidClamp(
  minPx: number,
  maxPx: number,
  minViewport: number,
  maxViewport: number,
): string {
  const minRem = formatRem(minPx);
  const maxRem = formatRem(maxPx);

  if (maxPx === minPx || maxViewport === minViewport) {
    return minRem;
  }

  const slope = (maxPx - minPx) / (maxViewport - minViewport);
  const intercept = minPx - slope * minViewport;
  const preferred = `calc(${formatRem(intercept)} + ${round(slope * 100, 2)}vw)`;

  return `clamp(${minRem}, ${preferred}, ${maxRem})`;
}

export function generateTypeScale(
  rawSettings: TypeScaleSettings,
): TypeScaleToken[] {
  const settings = clampSettings(rawSettings);

  return TYPE_TOKENS.map((token) => {
    const minPx = settings.fluid
      ? settings.minBase * settings.ratio ** token.exponent
      : settings.baseSize * settings.ratio ** token.exponent;
    const maxPx = settings.fluid
      ? settings.maxBase * settings.ratio ** token.exponent
      : minPx;

    return {
      key: token.key,
      exponent: token.exponent,
      labelKey: token.labelKey,
      minPx: round(minPx),
      maxPx: round(maxPx),
      cssSize: settings.fluid
        ? fluidClamp(minPx, maxPx, settings.minViewport, settings.maxViewport)
        : formatRem(minPx),
      lineHeight: getTokenLineHeight(token.exponent, settings.bodyLineHeight),
    };
  });
}

function tokenComment(token: TypeScaleToken, fluid: boolean): string {
  if (fluid) {
    return `/* ${token.minPx}px → ${token.maxPx}px */`;
  }
  return `/* ${token.minPx}px */`;
}

export function generateTypeScaleCss(
  tokens: TypeScaleToken[],
  settings: TypeScaleSettings,
): string {
  const lines = tokens
    .map(
      (token) =>
        `  --text-${token.key}: ${token.cssSize}; ${tokenComment(token, settings.fluid)}\n  --leading-${token.key}: ${token.lineHeight};`,
    )
    .join("\n\n");

  return `/* Generated with susa~ */\n:root {\n${lines}\n}`;
}

export function generateTypeScaleTailwind(tokens: TypeScaleToken[]): string {
  const entries = tokens
    .map(
      (token) =>
        `        "${token.key}": ["${token.cssSize}", { lineHeight: "${token.lineHeight}" }],`,
    )
    .join("\n");

  return `// tailwind.config.ts\nimport type { Config } from "tailwindcss";\n\nexport default {\n  theme: {\n    extend: {\n      fontSize: {\n${entries}\n      },\n    },\n  },\n} satisfies Config;`;
}

export function serializeTypeScale(settings: TypeScaleSettings): string {
  return [
    `base=${settings.baseSize}`,
    `ratio=${settings.ratio}`,
    `lh=${settings.bodyLineHeight}`,
    `fluid=${settings.fluid ? 1 : 0}`,
    `minvw=${settings.minViewport}`,
    `maxvw=${settings.maxViewport}`,
    `minbase=${settings.minBase}`,
    `maxbase=${settings.maxBase}`,
  ].join("&");
}

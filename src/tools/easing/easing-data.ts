export interface EasingSettings {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  duration: number;
}

export interface EasingPreset {
  id: string;
  labelKey: string;
  settings: EasingSettings;
}

export const EASING_LIMITS = {
  x: [0, 1] as const,
  y: [-0.5, 1.8] as const,
  duration: [100, 2000] as const,
};

export const DEFAULT_EASING: EasingSettings = {
  x1: 0.22,
  y1: 1,
  x2: 0.36,
  y2: 1,
  duration: 600,
};

export const EASING_PRESETS: EasingPreset[] = [
  {
    id: "linear",
    labelKey: "easing.presetLinear",
    settings: { x1: 0, y1: 0, x2: 1, y2: 1, duration: 600 },
  },
  {
    id: "ease",
    labelKey: "easing.presetEase",
    settings: { x1: 0.25, y1: 0.1, x2: 0.25, y2: 1, duration: 600 },
  },
  {
    id: "in",
    labelKey: "easing.presetIn",
    settings: { x1: 0.42, y1: 0, x2: 1, y2: 1, duration: 600 },
  },
  {
    id: "out",
    labelKey: "easing.presetOut",
    settings: { x1: 0, y1: 0, x2: 0.58, y2: 1, duration: 600 },
  },
  {
    id: "in-out",
    labelKey: "easing.presetInOut",
    settings: { x1: 0.42, y1: 0, x2: 0.58, y2: 1, duration: 600 },
  },
  {
    id: "snappy",
    labelKey: "easing.presetSnappy",
    settings: DEFAULT_EASING,
  },
  {
    id: "back",
    labelKey: "easing.presetBack",
    settings: { x1: 0.34, y1: 1.56, x2: 0.64, y2: 1, duration: 600 },
  },
];

export function clampEasing(settings: EasingSettings): EasingSettings {
  const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, Number.isFinite(value) ? value : 0));

  return {
    x1: clamp(settings.x1, EASING_LIMITS.x[0], EASING_LIMITS.x[1]),
    y1: clamp(settings.y1, EASING_LIMITS.y[0], EASING_LIMITS.y[1]),
    x2: clamp(settings.x2, EASING_LIMITS.x[0], EASING_LIMITS.x[1]),
    y2: clamp(settings.y2, EASING_LIMITS.y[0], EASING_LIMITS.y[1]),
    duration: Math.round(
      clamp(
        settings.duration,
        EASING_LIMITS.duration[0],
        EASING_LIMITS.duration[1],
      ),
    ),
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

export function parseEasing(params: URLSearchParams): EasingSettings {
  return clampEasing({
    x1: readNumber(params, "x1", DEFAULT_EASING.x1),
    y1: readNumber(params, "y1", DEFAULT_EASING.y1),
    x2: readNumber(params, "x2", DEFAULT_EASING.x2),
    y2: readNumber(params, "y2", DEFAULT_EASING.y2),
    duration: readNumber(params, "d", DEFAULT_EASING.duration),
  });
}

export function serializeEasing(settings: EasingSettings): string {
  return [
    `x1=${settings.x1}`,
    `y1=${settings.y1}`,
    `x2=${settings.x2}`,
    `y2=${settings.y2}`,
    `d=${settings.duration}`,
  ].join("&");
}

export function formatNumber(value: number): string {
  return Number(value.toFixed(2)).toString();
}

export function cubicBezier(settings: EasingSettings): string {
  return `cubic-bezier(${formatNumber(settings.x1)}, ${formatNumber(settings.y1)}, ${formatNumber(settings.x2)}, ${formatNumber(settings.y2)})`;
}

export function cubicBezierCompact(settings: EasingSettings): string {
  return `cubic-bezier(${formatNumber(settings.x1)},${formatNumber(settings.y1)},${formatNumber(settings.x2)},${formatNumber(settings.y2)})`;
}

export function generateEasingCss(settings: EasingSettings): string {
  return `/* Generated with susa~ */\n:root {\n  --ease-custom: ${cubicBezier(settings)};\n  --duration-custom: ${settings.duration}ms;\n}\n\n.animated {\n  transition-property: transform, opacity;\n  transition-duration: ${settings.duration}ms;\n  transition-timing-function: ${cubicBezier(settings)};\n}`;
}

export function generateEasingTailwind(settings: EasingSettings): string {
  return `<div class="transition-[transform,opacity] duration-[${settings.duration}ms] ease-[${cubicBezierCompact(settings)}]">\n  <!-- animated content -->\n</div>`;
}

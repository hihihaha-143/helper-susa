export interface RGB {
  r: number;
  g: number;
  b: number;
}

export type ContrastLevel = "aaa" | "aa" | "medium" | "low";

export interface ContrastResult {
  ratio: number;
  normalAA: boolean;
  normalAAA: boolean;
  largeAA: boolean;
  largeAAA: boolean;
  uiAA: boolean;
  level: ContrastLevel;
}

export type SuggestionTarget = "AA" | "AAA";
export type SuggestionDirection = "lighter" | "darker";

export interface TextColorSuggestion {
  hex: string;
  ratio: number;
  target: SuggestionTarget;
  direction: SuggestionDirection;
}

export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, "");

  if (/^[0-9a-f]{3}$/i.test(cleaned)) {
    return `#${cleaned
      .split("")
      .map((character) => character + character)
      .join("")
      .toUpperCase()}`;
  }

  if (/^[0-9a-f]{6}$/i.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }

  return null;
}

export function hexToRgb(hex: string): RGB | null {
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

export function rgbToHex({ r, g, b }: RGB): string {
  const channel = (value: number) =>
    Math.round(Math.min(Math.max(value, 0), 255))
      .toString(16)
      .padStart(2, "0");

  return `#${channel(r)}${channel(g)}${channel(b)}`.toUpperCase();
}

function channelToLinear(channel: number): number {
  const normalized = channel / 255;
  return normalized <= 0.04045
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(color: RGB): number {
  const r = channelToLinear(color.r);
  const g = channelToLinear(color.g);
  const b = channelToLinear(color.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(first: string, second: string): number {
  const firstRgb = hexToRgb(first);
  const secondRgb = hexToRgb(second);

  if (!firstRgb || !secondRgb) {
    return 0;
  }

  const firstLuminance = relativeLuminance(firstRgb);
  const secondLuminance = relativeLuminance(secondRgb);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);

  return (lighter + 0.05) / (darker + 0.05);
}

export function getContrastResult(
  foreground: string,
  background: string,
): ContrastResult {
  const rawRatio = contrastRatio(foreground, background);
  const ratio = Math.round(rawRatio * 100) / 100;

  const normalAAA = rawRatio >= 7;
  const normalAA = rawRatio >= 4.5;
  const largeAAA = rawRatio >= 4.5;
  const largeAA = rawRatio >= 3;

  let level: ContrastLevel = "low";
  if (normalAAA) {
    level = "aaa";
  } else if (normalAA) {
    level = "aa";
  } else if (largeAA) {
    level = "medium";
  }

  return {
    ratio,
    normalAA,
    normalAAA,
    largeAA,
    largeAAA,
    uiAA: rawRatio >= 3,
    level,
  };
}

function mixColor(from: RGB, to: RGB, weight: number): RGB {
  return {
    r: from.r + (to.r - from.r) * weight,
    g: from.g + (to.g - from.g) * weight,
    b: from.b + (to.b - from.b) * weight,
  };
}

function findClosestTextColor(
  foreground: RGB,
  background: RGB,
  targetRatio: number,
  direction: SuggestionDirection,
): RGB | null {
  const target =
    direction === "darker" ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 };
  const farEnd = mixColor(foreground, target, 1);

  if (contrastRatio(rgbToHex(farEnd), rgbToHex(background)) < targetRatio) {
    return null;
  }

  let low = 0;
  let high = 1;
  let best = farEnd;

  for (let step = 0; step < 24; step += 1) {
    const middle = (low + high) / 2;
    const candidate = mixColor(foreground, target, middle);
    const ratio = contrastRatio(rgbToHex(candidate), rgbToHex(background));

    if (ratio >= targetRatio) {
      best = candidate;
      high = middle;
    } else {
      low = middle;
    }
  }

  return best;
}

function colorDistance(first: RGB, second: RGB): number {
  return Math.sqrt(
    (first.r - second.r) ** 2 +
      (first.g - second.g) ** 2 +
      (first.b - second.b) ** 2,
  );
}

/**
 * Returns the closest lighter/darker text colors that reach AA, plus optional
 * AAA alternatives, for pairs that currently fail normal-text contrast.
 */
export function suggestTextColors(
  foreground: string,
  background: string,
): TextColorSuggestion[] {
  const foregroundRgb = hexToRgb(foreground);
  const backgroundRgb = hexToRgb(background);

  if (!foregroundRgb || !backgroundRgb) {
    return [];
  }

  const currentRatio = contrastRatio(foreground, background);
  if (currentRatio >= 7) {
    return [];
  }

  const targets: SuggestionTarget[] =
    currentRatio >= 4.5 ? ["AAA"] : ["AA", "AAA"];
  const suggestions: TextColorSuggestion[] = [];

  for (const target of targets) {
    const targetRatio = target === "AAA" ? 7 : 4.5;
    const candidates: TextColorSuggestion[] = [];

    for (const direction of ["darker", "lighter"] as const) {
      const candidate = findClosestTextColor(
        foregroundRgb,
        backgroundRgb,
        targetRatio,
        direction,
      );

      if (!candidate) {
        continue;
      }

      const hex = rgbToHex(candidate);
      if (hex.toUpperCase() === foreground.toUpperCase()) {
        continue;
      }

      const ratio = contrastRatio(hex, background);
      if (ratio < targetRatio) {
        continue;
      }

      candidates.push({
        hex,
        ratio: Math.round(ratio * 100) / 100,
        target,
        direction,
      });
    }

    candidates.sort(
      (first, second) =>
        colorDistance(foregroundRgb, hexToRgb(first.hex) ?? foregroundRgb) -
        colorDistance(foregroundRgb, hexToRgb(second.hex) ?? foregroundRgb),
    );

    suggestions.push(...candidates);
  }

  return suggestions
    .filter(
      (suggestion, index, list) =>
        list.findIndex(
          (item) => item.hex.toUpperCase() === suggestion.hex.toUpperCase(),
        ) === index,
    )
    .slice(0, 4);
}

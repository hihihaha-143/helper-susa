import { normalizeHex } from "@/lib/color";

export type TriangleDirection = "up" | "right" | "down" | "left";

export interface TriangleSettings {
  direction: TriangleDirection;
  width: number;
  height: number;
  rotation: number;
  color: string;
}

export const TRIANGLE_LIMITS = {
  width: [8, 220] as const,
  height: [8, 220] as const,
  rotation: [-180, 180] as const,
};

export const TRIANGLE_DIRECTIONS: TriangleDirection[] = [
  "up",
  "right",
  "down",
  "left",
];

export const DEFAULT_TRIANGLE: TriangleSettings = {
  direction: "up",
  width: 140,
  height: 100,
  rotation: 0,
  color: "#3B1F3A",
};

function formatLength(value: number): string {
  return Number(value.toFixed(1)).toString();
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}

export function clampTriangle(settings: TriangleSettings): TriangleSettings {
  return {
    direction: TRIANGLE_DIRECTIONS.includes(settings.direction)
      ? settings.direction
      : DEFAULT_TRIANGLE.direction,
    width: Math.round(
      clampNumber(
        settings.width,
        TRIANGLE_LIMITS.width[0],
        TRIANGLE_LIMITS.width[1],
      ),
    ),
    height: Math.round(
      clampNumber(
        settings.height,
        TRIANGLE_LIMITS.height[0],
        TRIANGLE_LIMITS.height[1],
      ),
    ),
    rotation: Math.round(
      clampNumber(
        settings.rotation,
        TRIANGLE_LIMITS.rotation[0],
        TRIANGLE_LIMITS.rotation[1],
      ),
    ),
    color: normalizeHex(settings.color) ?? DEFAULT_TRIANGLE.color,
  };
}

export interface TriangleBorders {
  top: string;
  right: string;
  bottom: string;
  left: string;
}

export function triangleBorders(settings: TriangleSettings): TriangleBorders {
  const halfWidth = `${formatLength(settings.width / 2)}px`;
  const halfHeight = `${formatLength(settings.height / 2)}px`;
  const width = `${formatLength(settings.width)}px`;
  const height = `${formatLength(settings.height)}px`;
  const color = settings.color;

  switch (settings.direction) {
    case "down":
      return {
        top: `${height} solid ${color}`,
        right: `${halfWidth} solid transparent`,
        bottom: "0",
        left: `${halfWidth} solid transparent`,
      };
    case "right":
      return {
        top: `${halfHeight} solid transparent`,
        right: "0",
        bottom: `${halfHeight} solid transparent`,
        left: `${width} solid ${color}`,
      };
    case "left":
      return {
        top: `${halfHeight} solid transparent`,
        right: `${width} solid ${color}`,
        bottom: `${halfHeight} solid transparent`,
        left: "0",
      };
    case "up":
    default:
      return {
        top: "0",
        right: `${halfWidth} solid transparent`,
        bottom: `${height} solid ${color}`,
        left: `${halfWidth} solid transparent`,
      };
  }
}

export function triangleStyle(settings: TriangleSettings): {
  width: 0;
  height: 0;
  borderTop: string;
  borderRight: string;
  borderBottom: string;
  borderLeft: string;
  transform: string;
} {
  const borders = triangleBorders(settings);

  return {
    width: 0,
    height: 0,
    borderTop: borders.top,
    borderRight: borders.right,
    borderBottom: borders.bottom,
    borderLeft: borders.left,
    transform: `rotate(${settings.rotation}deg)`,
  };
}

export function generateTriangleCss(settings: TriangleSettings): string {
  const borders = triangleBorders(settings);

  return `/* Generated with susa~ */\n.triangle {\n  width: 0;\n  height: 0;\n  border-top: ${borders.top};\n  border-right: ${borders.right};\n  border-bottom: ${borders.bottom};\n  border-left: ${borders.left};\n  transform: rotate(${settings.rotation}deg);\n}`;
}

export function generateTriangleScss(settings: TriangleSettings): string {
  const borders = triangleBorders(settings);

  return `/* Generated with susa~ */\n$triangle-color: ${settings.color};\n\n.triangle {\n  width: 0;\n  height: 0;\n  border-top: ${borders.top.replace(settings.color, "$triangle-color")};\n  border-right: ${borders.right.replace(settings.color, "$triangle-color")};\n  border-bottom: ${borders.bottom.replace(settings.color, "$triangle-color")};\n  border-left: ${borders.left.replace(settings.color, "$triangle-color")};\n  transform: rotate(${settings.rotation}deg);\n}`;
}

export function generateTriangleJss(settings: TriangleSettings): string {
  const borders = triangleBorders(settings);

  return `const triangle = {\n  width: 0,\n  height: 0,\n  borderTop: "${borders.top}",\n  borderRight: "${borders.right}",\n  borderBottom: "${borders.bottom}",\n  borderLeft: "${borders.left}",\n  transform: "rotate(${settings.rotation}deg)",\n};`;
}

export function serializeTriangle(settings: TriangleSettings): string {
  const params = new URLSearchParams();
  params.set("dir", settings.direction);
  params.set("w", String(settings.width));
  params.set("h", String(settings.height));
  params.set("r", String(settings.rotation));
  params.set("color", settings.color);
  return params.toString();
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

export function parseTriangle(params: URLSearchParams): TriangleSettings {
  const direction = params.get("dir");
  const color = normalizeHex(params.get("color") ?? "");

  return clampTriangle({
    direction: TRIANGLE_DIRECTIONS.includes(direction as TriangleDirection)
      ? (direction as TriangleDirection)
      : DEFAULT_TRIANGLE.direction,
    width: readNumber(params, "w", DEFAULT_TRIANGLE.width),
    height: readNumber(params, "h", DEFAULT_TRIANGLE.height),
    rotation: readNumber(params, "r", DEFAULT_TRIANGLE.rotation),
    color: color ?? DEFAULT_TRIANGLE.color,
  });
}

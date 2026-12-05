import { normalizeHex } from "@/lib/color";

export type GradientType = "linear" | "radial" | "conic";
export type RadialShape = "circle" | "ellipse";

export interface GradientStop {
  id: string;
  color: string;
  position: number;
}

export interface GradientSettings {
  type: GradientType;
  angle: number;
  shape: RadialShape;
  posX: number;
  posY: number;
  stops: GradientStop[];
}

export const GRADIENT_LIMITS = {
  angle: [0, 360] as const,
  position: [0, 100] as const,
  stops: [2, 6] as const,
};

export const GRADIENT_TYPES: GradientType[] = ["linear", "radial", "conic"];
export const RADIAL_SHAPES: RadialShape[] = ["circle", "ellipse"];

let stopSequence = 0;

function nextStopId(): string {
  stopSequence += 1;
  return `stop-${stopSequence}`;
}

export function createStop(color: string, position: number): GradientStop {
  return {
    id: nextStopId(),
    color: normalizeHex(color) ?? "#3B1F3A",
    position,
  };
}

export function createDefaultGradient(): GradientSettings {
  return {
    type: "linear",
    angle: 135,
    shape: "circle",
    posX: 50,
    posY: 50,
    stops: [
      createStop("#3B1F3A", 0),
      createStop("#C89DBA", 54),
      createStop("#F1E8DE", 100),
    ],
  };
}

export const DEFAULT_GRADIENT = createDefaultGradient();

export interface GradientPreset {
  id: string;
  labelKey: string;
  settings: GradientSettings;
}

function preset(
  id: string,
  labelKey: string,
  type: GradientType,
  angle: number,
  stops: Array<[string, number]>,
  shape: RadialShape = "circle",
  posX = 50,
  posY = 50,
): GradientPreset {
  return {
    id,
    labelKey,
    settings: {
      type,
      angle,
      shape,
      posX,
      posY,
      stops: stops.map(([color, position]) => createStop(color, position)),
    },
  };
}

export const GRADIENT_PRESETS: GradientPreset[] = [
  preset("fig", "gradient.presetFig", "linear", 135, [
    ["#3B1F3A", 0],
    ["#C89DBA", 54],
    ["#F1E8DE", 100],
  ]),
  preset("sunset", "gradient.presetSunset", "linear", 105, [
    ["#FF7A59", 0],
    ["#FFD166", 48],
    ["#6A4C93", 100],
  ]),
  preset("ocean", "gradient.presetOcean", "linear", 160, [
    ["#0F2027", 0],
    ["#2C5364", 55],
    ["#6DD5FA", 100],
  ]),
  preset(
    "aurora",
    "gradient.presetAurora",
    "radial",
    0,
    [
      ["#6DD5FA", 0],
      ["#92FE9D", 52],
      ["#6A11CB", 100],
    ],
    "circle",
    32,
    28,
  ),
  preset("mono", "gradient.presetMono", "linear", 90, [
    ["#F4EDE7", 0],
    ["#3B1F3A", 100],
  ]),
];

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}

export function clampGradient(settings: GradientSettings): GradientSettings {
  const type = GRADIENT_TYPES.includes(settings.type)
    ? settings.type
    : "linear";
  const shape = RADIAL_SHAPES.includes(settings.shape)
    ? settings.shape
    : "circle";

  const stops = settings.stops
    .slice(0, GRADIENT_LIMITS.stops[1])
    .map((stop) => ({
      id: stop.id,
      color: normalizeHex(stop.color) ?? "#3B1F3A",
      position: clampNumber(
        stop.position,
        GRADIENT_LIMITS.position[0],
        GRADIENT_LIMITS.position[1],
      ),
    }));

  while (stops.length < GRADIENT_LIMITS.stops[0]) {
    stops.push(createStop("#3B1F3A", stops.length === 0 ? 0 : 100));
  }

  return {
    type,
    angle: clampNumber(
      settings.angle,
      GRADIENT_LIMITS.angle[0],
      GRADIENT_LIMITS.angle[1],
    ),
    shape,
    posX: clampNumber(settings.posX, 0, 100),
    posY: clampNumber(settings.posY, 0, 100),
    stops,
  };
}

export function gradientValue(settings: GradientSettings): string {
  const stops = [...settings.stops]
    .sort((first, second) => first.position - second.position)
    .map((stop) => `${stop.color} ${Number(stop.position.toFixed(1))}%`)
    .join(", ");

  if (settings.type === "radial") {
    return `radial-gradient(${settings.shape} at ${Number(settings.posX.toFixed(0))}% ${Number(settings.posY.toFixed(0))}%, ${stops})`;
  }

  if (settings.type === "conic") {
    return `conic-gradient(from ${Number(settings.angle.toFixed(0))}deg at ${Number(settings.posX.toFixed(0))}% ${Number(settings.posY.toFixed(0))}%, ${stops})`;
  }

  return `linear-gradient(${Number(settings.angle.toFixed(0))}deg, ${stops})`;
}

export function generateGradientCss(settings: GradientSettings): string {
  return `/* Generated with susa~ */\n.gradient {\n  background-image: ${gradientValue(settings)};\n}`;
}

export function generateGradientTailwind(settings: GradientSettings): string {
  const arbitraryValue = gradientValue(settings).replace(/\s+/g, "_");
  return `<div class="bg-[${arbitraryValue}]">\n  <!-- gradient surface -->\n</div>`;
}

export function serializeGradient(settings: GradientSettings): string {
  const params = new URLSearchParams();
  params.set("type", settings.type);
  params.set("angle", String(Math.round(settings.angle)));
  params.set("shape", settings.shape);
  params.set("x", String(Math.round(settings.posX)));
  params.set("y", String(Math.round(settings.posY)));
  params.set(
    "stops",
    settings.stops
      .map(
        (stop) =>
          `${stop.color.replace("#", "")}@${Number(stop.position.toFixed(1))}`,
      )
      .join("|"),
  );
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

export function parseGradient(params: URLSearchParams): GradientSettings {
  const typeParam = params.get("type");
  const type: GradientType = GRADIENT_TYPES.includes(typeParam as GradientType)
    ? (typeParam as GradientType)
    : DEFAULT_GRADIENT.type;
  const shapeParam = params.get("shape");
  const shape: RadialShape = RADIAL_SHAPES.includes(shapeParam as RadialShape)
    ? (shapeParam as RadialShape)
    : DEFAULT_GRADIENT.shape;

  const stopsParam = params.get("stops");
  let stops: GradientStop[] = DEFAULT_GRADIENT.stops.map((stop) => ({
    ...stop,
    id: nextStopId(),
  }));

  if (stopsParam) {
    const parsed: GradientStop[] = [];
    for (const chunk of stopsParam.split("|").slice(0, 6)) {
      const [colorRaw, positionRaw] = chunk.split("@");
      const color = normalizeHex(colorRaw ?? "");
      const position = Number(positionRaw);
      if (color && Number.isFinite(position)) {
        parsed.push(createStop(color, position));
      }
    }
    if (parsed.length >= GRADIENT_LIMITS.stops[0]) {
      stops = parsed;
    }
  }

  return clampGradient({
    type,
    angle: readNumber(params, "angle", DEFAULT_GRADIENT.angle),
    shape,
    posX: readNumber(params, "x", DEFAULT_GRADIENT.posX),
    posY: readNumber(params, "y", DEFAULT_GRADIENT.posY),
    stops,
  });
}

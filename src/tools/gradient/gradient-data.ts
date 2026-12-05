import { normalizeHex } from "@/lib/color";

export type GradientType = "linear" | "radial" | "conic" | "mesh";
export type RadialShape = "circle" | "ellipse";

export interface GradientStop {
  id: string;
  color: string;
  position: number;
}

export interface MeshBlob {
  id: string;
  color: string;
  x: number;
  y: number;
}

export interface GradientSettings {
  type: GradientType;
  angle: number;
  shape: RadialShape;
  posX: number;
  posY: number;
  stops: GradientStop[];
  meshBase: string;
  meshSize: number;
  meshBlobs: MeshBlob[];
}

export const GRADIENT_LIMITS = {
  angle: [0, 360] as const,
  position: [0, 100] as const,
  stops: [2, 6] as const,
  meshSize: [25, 95] as const,
};

export const GRADIENT_TYPES: GradientType[] = [
  "linear",
  "radial",
  "conic",
  "mesh",
];
export const RADIAL_SHAPES: RadialShape[] = ["circle", "ellipse"];

let stopSequence = 0;
let blobSequence = 0;

function nextStopId(): string {
  stopSequence += 1;
  return `stop-${stopSequence}`;
}

function nextBlobId(): string {
  blobSequence += 1;
  return `blob-${blobSequence}`;
}

export function createStop(color: string, position: number): GradientStop {
  return {
    id: nextStopId(),
    color: normalizeHex(color) ?? "#3B1F3A",
    position,
  };
}

export function createMeshBlob(color: string, x: number, y: number): MeshBlob {
  return {
    id: nextBlobId(),
    color: normalizeHex(color) ?? "#C89DBA",
    x,
    y,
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
    meshBase: "#F1E8DE",
    meshSize: 62,
    meshBlobs: [
      createMeshBlob("#3B1F3A", 18, 25),
      createMeshBlob("#C89DBA", 80, 30),
      createMeshBlob("#6DD5FA", 52, 85),
    ],
  };
}

export const DEFAULT_GRADIENT = createDefaultGradient();

export interface GradientPreset {
  id: string;
  labelKey: string;
  settings: GradientSettings;
}

function createPreset(
  id: string,
  labelKey: string,
  type: GradientType,
  angle: number,
  stops: Array<[string, number]>,
  options?: {
    shape?: RadialShape;
    posX?: number;
    posY?: number;
    meshBase?: string;
    meshSize?: number;
    meshBlobs?: Array<[string, number, number]>;
  },
): GradientPreset {
  const base = createDefaultGradient();

  return {
    id,
    labelKey,
    settings: {
      ...base,
      type,
      angle,
      shape: options?.shape ?? base.shape,
      posX: options?.posX ?? base.posX,
      posY: options?.posY ?? base.posY,
      stops: stops.map(([color, position]) => createStop(color, position)),
      meshBase: options?.meshBase ?? base.meshBase,
      meshSize: options?.meshSize ?? base.meshSize,
      meshBlobs: (options?.meshBlobs ?? []).map(([color, x, y]) =>
        createMeshBlob(color, x, y),
      ),
    },
  };
}

export const GRADIENT_PRESETS: GradientPreset[] = [
  createPreset("fig", "gradient.presetFig", "linear", 135, [
    ["#3B1F3A", 0],
    ["#C89DBA", 54],
    ["#F1E8DE", 100],
  ]),
  createPreset("sunset", "gradient.presetSunset", "linear", 105, [
    ["#FF7A59", 0],
    ["#FFD166", 48],
    ["#6A4C93", 100],
  ]),
  createPreset("ocean", "gradient.presetOcean", "linear", 160, [
    ["#0F2027", 0],
    ["#2C5364", 55],
    ["#6DD5FA", 100],
  ]),
  createPreset("candy", "gradient.presetCandy", "linear", 120, [
    ["#FF9A9E", 0],
    ["#FAD0C4", 52],
    ["#FBC2EB", 100],
  ]),
  createPreset(
    "aurora",
    "gradient.presetAurora",
    "radial",
    0,
    [
      ["#6DD5FA", 0],
      ["#92FE9D", 52],
      ["#6A11CB", 100],
    ],
    { shape: "circle", posX: 32, posY: 28 },
  ),
  createPreset("mono", "gradient.presetMono", "linear", 90, [
    ["#F4EDE7", 0],
    ["#3B1F3A", 100],
  ]),
  createPreset(
    "mesh-fig",
    "gradient.presetMeshFig",
    "mesh",
    0,
    [
      ["#3B1F3A", 0],
      ["#C89DBA", 100],
    ],
    {
      meshBase: "#F1E8DE",
      meshSize: 66,
      meshBlobs: [
        ["#3B1F3A", 18, 22],
        ["#C89DBA", 82, 30],
        ["#6DD5FA", 50, 86],
      ],
    },
  ),
  createPreset(
    "mesh-aurora",
    "gradient.presetMeshAurora",
    "mesh",
    0,
    [
      ["#6DD5FA", 0],
      ["#6A11CB", 100],
    ],
    {
      meshBase: "#0F172A",
      meshSize: 70,
      meshBlobs: [
        ["#6DD5FA", 24, 22],
        ["#92FE9D", 78, 34],
        ["#6A11CB", 52, 86],
      ],
    },
  ),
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

  const meshBlobs = settings.meshBlobs.slice(0, 3).map((blob) => ({
    id: blob.id,
    color: normalizeHex(blob.color) ?? "#C89DBA",
    x: clampNumber(blob.x, 0, 100),
    y: clampNumber(blob.y, 0, 100),
  }));

  while (meshBlobs.length < 3) {
    const fallback =
      DEFAULT_GRADIENT.meshBlobs[meshBlobs.length] ??
      DEFAULT_GRADIENT.meshBlobs[0]!;
    meshBlobs.push({
      ...fallback,
      id: nextBlobId(),
    });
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
    meshBase: normalizeHex(settings.meshBase) ?? "#F1E8DE",
    meshSize: clampNumber(
      settings.meshSize,
      GRADIENT_LIMITS.meshSize[0],
      GRADIENT_LIMITS.meshSize[1],
    ),
    meshBlobs,
  };
}

export function gradientValue(settings: GradientSettings): string {
  if (settings.type === "mesh") {
    return settings.meshBlobs
      .map(
        (blob) =>
          `radial-gradient(circle at ${Number(blob.x.toFixed(0))}% ${Number(blob.y.toFixed(0))}%, ${blob.color} 0%, transparent ${Number(settings.meshSize.toFixed(0))}%)`,
      )
      .join(", ");
  }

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

export function gradientBackgroundColor(
  settings: GradientSettings,
): string | undefined {
  return settings.type === "mesh" ? settings.meshBase : undefined;
}

export function generateGradientCss(settings: GradientSettings): string {
  if (settings.type === "mesh") {
    const layers = settings.meshBlobs
      .map(
        (blob) =>
          `    radial-gradient(circle at ${Number(blob.x.toFixed(0))}% ${Number(blob.y.toFixed(0))}%, ${blob.color} 0%, transparent ${Number(settings.meshSize.toFixed(0))}%)`,
      )
      .join(",\n");

    return `/* Generated with susa~ */\n.gradient {\n  background-color: ${settings.meshBase};\n  background-image:\n${layers};\n}`;
  }

  return `/* Generated with susa~ */\n.gradient {\n  background-image: ${gradientValue(settings)};\n}`;
}

export function generateGradientTailwind(settings: GradientSettings): string {
  const arbitraryValue = gradientValue(settings).replace(/\s+/g, "_");
  return `<div class="bg-[${arbitraryValue}]">\n  <!-- gradient surface -->\n</div>`;
}

export function generateGradientInline(settings: GradientSettings): string {
  const background =
    settings.type === "mesh"
      ? `background-color: ${settings.meshBase}; background-image: ${gradientValue(settings)};`
      : `background-image: ${gradientValue(settings)};`;

  return `<div style="${background}">\n  <!-- gradient surface -->\n</div>`;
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

  if (settings.type === "mesh") {
    params.set("meshbase", settings.meshBase);
    params.set("meshsize", String(Math.round(settings.meshSize)));
    params.set(
      "blobs",
      settings.meshBlobs
        .map(
          (blob) =>
            `${blob.color.replace("#", "")}@${Math.round(blob.x)}@${Math.round(blob.y)}`,
        )
        .join("|"),
    );
  }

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

  let meshBlobs = DEFAULT_GRADIENT.meshBlobs.map((blob) => ({
    ...blob,
    id: nextBlobId(),
  }));
  const blobsParam = params.get("blobs");
  if (blobsParam) {
    const parsed: MeshBlob[] = [];
    for (const chunk of blobsParam.split("|").slice(0, 3)) {
      const [colorRaw, xRaw, yRaw] = chunk.split("@");
      const color = normalizeHex(colorRaw ?? "");
      const x = Number(xRaw);
      const y = Number(yRaw);
      if (color && Number.isFinite(x) && Number.isFinite(y)) {
        parsed.push(createMeshBlob(color, x, y));
      }
    }
    if (parsed.length === 3) {
      meshBlobs = parsed;
    }
  }

  return clampGradient({
    type,
    angle: readNumber(params, "angle", DEFAULT_GRADIENT.angle),
    shape,
    posX: readNumber(params, "x", DEFAULT_GRADIENT.posX),
    posY: readNumber(params, "y", DEFAULT_GRADIENT.posY),
    stops,
    meshBase:
      normalizeHex(params.get("meshbase") ?? "") ?? DEFAULT_GRADIENT.meshBase,
    meshSize: readNumber(params, "meshsize", DEFAULT_GRADIENT.meshSize),
    meshBlobs,
  });
}

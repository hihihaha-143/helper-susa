import { normalizeHex } from "@/lib/color";

export type TokenGroup = "color" | "space" | "radius";

export interface DesignToken {
  id: string;
  group: TokenGroup;
  name: string;
  value: string;
}

export interface TokenGroupDefinition {
  id: TokenGroup;
  labelKey: string;
  addLabelKey: string;
  prefix: string;
  tailwindKey: "colors" | "spacing" | "borderRadius";
  defaultName: string;
  defaultValue: string;
}

export const TOKEN_GROUPS: TokenGroupDefinition[] = [
  {
    id: "color",
    labelKey: "cssVars.colors",
    addLabelKey: "cssVars.addColor",
    prefix: "color",
    tailwindKey: "colors",
    defaultName: "accent",
    defaultValue: "#C89DBA",
  },
  {
    id: "space",
    labelKey: "cssVars.space",
    addLabelKey: "cssVars.addSpace",
    prefix: "space",
    tailwindKey: "spacing",
    defaultName: "8",
    defaultValue: "2rem",
  },
  {
    id: "radius",
    labelKey: "cssVars.radius",
    addLabelKey: "cssVars.addRadius",
    prefix: "radius",
    tailwindKey: "borderRadius",
    defaultName: "xl",
    defaultValue: "20px",
  },
];

const DEFAULT_TOKEN_DRAFTS: Omit<DesignToken, "id">[] = [
  { group: "color", name: "brand", value: "#3B1F3A" },
  { group: "color", name: "accent", value: "#C89DBA" },
  { group: "color", name: "surface", value: "#F7F3ED" },
  { group: "color", name: "ink", value: "#261B24" },
  { group: "space", name: "1", value: "0.25rem" },
  { group: "space", name: "2", value: "0.5rem" },
  { group: "space", name: "4", value: "1rem" },
  { group: "space", name: "6", value: "1.5rem" },
  { group: "radius", name: "sm", value: "8px" },
  { group: "radius", name: "md", value: "16px" },
  { group: "radius", name: "lg", value: "24px" },
];

let tokenSequence = 0;

function nextTokenId(): string {
  tokenSequence += 1;
  return `token-${tokenSequence}`;
}

export function createDefaultTokens(): DesignToken[] {
  return DEFAULT_TOKEN_DRAFTS.map((token) => ({
    ...token,
    id: nextTokenId(),
  }));
}

export function createToken(
  group: TokenGroup,
  name: string,
  value: string,
): DesignToken {
  return { id: nextTokenId(), group, name, value };
}

export function sanitizeTokenName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^[-_]+|[-_]+$/g, "")
    .slice(0, 40);
}

export function uniqueTokenName(
  tokens: DesignToken[],
  group: TokenGroup,
  requested: string,
  ignoreId?: string,
): string {
  const base = sanitizeTokenName(requested) || "token";
  const names = new Set(
    tokens
      .filter(
        (token) =>
          token.group === group && (ignoreId ? token.id !== ignoreId : true),
      )
      .map((token) => token.name),
  );

  if (!names.has(base)) {
    return base;
  }

  let suffix = 2;
  while (names.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}

export function tokenVariableName(token: DesignToken): string {
  return `--${token.group}-${token.name}`;
}

export function groupForId(id: TokenGroup): TokenGroupDefinition {
  return TOKEN_GROUPS.find((group) => group.id === id) ?? TOKEN_GROUPS[0]!;
}

export function serializeTokens(tokens: DesignToken[]): string {
  return tokens
    .map(
      (token) =>
        `${token.group}:${encodeURIComponent(token.name)}=${encodeURIComponent(token.value)}`,
    )
    .join("|");
}

export function parseTokens(serialized: string | null): DesignToken[] | null {
  if (!serialized) {
    return null;
  }

  const parts = serialized.split("|").slice(0, 60);
  const parsed: DesignToken[] = [];

  for (const part of parts) {
    const separator = part.indexOf(":");
    const equals = part.indexOf("=");
    if (separator <= 0 || equals <= separator) {
      return null;
    }

    const group = part.slice(0, separator);
    if (!TOKEN_GROUPS.some((item) => item.id === group)) {
      return null;
    }

    let name: string;
    let value: string;
    try {
      name = decodeURIComponent(part.slice(separator + 1, equals));
      value = decodeURIComponent(part.slice(equals + 1));
    } catch {
      return null;
    }

    const cleanName = sanitizeTokenName(name);
    const cleanValue = value.trim();
    if (!cleanName || !cleanValue) {
      return null;
    }

    parsed.push({
      id: nextTokenId(),
      group: group as TokenGroup,
      name: cleanName,
      value: cleanValue,
    });
  }

  return parsed.length > 0 ? parsed : null;
}

function tokensByGroup(tokens: DesignToken[]) {
  return TOKEN_GROUPS.map((group) => ({
    group,
    tokens: tokens.filter((token) => token.group === group.id),
  })).filter((entry) => entry.tokens.length > 0);
}

export function generateCss(tokens: DesignToken[]): string {
  const lines = tokensByGroup(tokens)
    .flatMap(({ tokens: groupTokens }) => groupTokens)
    .map((token) => `  --${token.group}-${token.name}: ${token.value};`)
    .join("\n");

  return `/* Generated with susa~ */\n:root {\n${lines}\n}`;
}

export function generateTailwind(tokens: DesignToken[]): string {
  const groups = tokensByGroup(tokens)
    .map(({ group, tokens: groupTokens }) => {
      const entries = groupTokens
        .map(
          (token) =>
            `        "${token.name}": "var(--${token.group}-${token.name})",`,
        )
        .join("\n");
      return `      ${group.tailwindKey}: {\n${entries}\n      },`;
    })
    .join("\n");

  return `// tailwind.config.ts\nimport type { Config } from "tailwindcss";\n\n// Uses the CSS variables from the CSS tab.\nexport default {\n  theme: {\n    extend: {\n${groups}\n    },\n  },\n} satisfies Config;`;
}

export function generateJson(tokens: DesignToken[]): string {
  const result: Record<string, Record<string, string>> = {};

  for (const { group, tokens: groupTokens } of tokensByGroup(tokens)) {
    result[group.id] = Object.fromEntries(
      groupTokens.map((token) => [token.name, token.value]),
    );
  }

  return JSON.stringify(result, null, 2);
}

export function normalizeColorValue(value: string): string | null {
  return normalizeHex(value);
}

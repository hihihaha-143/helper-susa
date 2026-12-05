import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/**
 * lucide-animated ships all ~700 icons in one barrel file and exposes no
 * per-icon entry points. Without help Rollup keeps the whole 1.4 MB module.
 * This small build-time filter keeps only the animated icons used by the app
 * while preserving the package's own implementation.
 */
const ANIMATED_ICONS = [
  "ArrowRight",
  "Check",
  "Copy",
  "Github",
  "Menu",
  "Moon",
  "Search",
  "Sparkles",
  "Sun",
  "X",
] as const;

function lucideAnimatedTreeShake(): Plugin {
  return {
    name: "lucide-animated-tree-shake",
    enforce: "pre",
    transform(code, id) {
      if (!id.includes("lucide-animated") || !id.endsWith("index.js")) {
        return null;
      }

      const headers = [
        ...code.matchAll(/^\/\/ src\/icons\/([A-Za-z0-9]+)\.tsx$/gm),
      ];
      const blocks = new Map<string, string>();

      headers.forEach((header, index) => {
        const name = header[1];
        const start = header.index;
        const end = headers[index + 1]?.index ?? code.indexOf("\nexport {");
        if (name && start !== undefined && end > start) {
          blocks.set(name, code.slice(start, end));
        }
      });

      // `cn` is the one shared utility used by every generated icon block.
      const kept = ANIMATED_ICONS.map((name) => blocks.get(name))
        .filter((block): block is string => Boolean(block))
        .join("\n");
      const iconExports = ANIMATED_ICONS.map((name) => `${name}Icon`).join(
        ", ",
      );

      return {
        code: `function cn(...classes) {\n  return classes.filter(Boolean).join(" ");\n}\n\n${kept}\nexport { ${iconExports} };\n`,
        map: null,
      };
    },
  };
}

const basePath = process.env.VITE_BASE_PATH ?? "/";

export default defineConfig({
  base: basePath.endsWith("/") ? basePath : `${basePath}/`,
  plugins: [lucideAnimatedTreeShake(), react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    target: "es2020",
    cssCodeSplit: true,
    sourcemap: false,
  },
});

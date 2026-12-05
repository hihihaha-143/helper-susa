import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: {
        "2xl": "1200px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        fig: {
          DEFAULT: "hsl(var(--fig))",
          soft: "hsl(var(--fig-soft))",
          foreground: "hsl(var(--fig-foreground))",
        },
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "24px",
        lg: "12px",
        md: "10px",
        sm: "8px",
      },
      fontFamily: {
        sans: [
          "Inter Variable",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        mono: [
          "SFMono-Regular",
          "Cascadia Code",
          "Cascadia Mono",
          "Consolas",
          "Liberation Mono",
          "monospace",
        ],
      },
      letterSpacing: {
        tighter: "-0.045em",
        tight: "-0.025em",
        normal: "0",
        wide: "0.04em",
        wider: "0.08em",
        widest: "0.16em",
      },
      boxShadow: {
        card: "0 1px 2px hsl(var(--shadow-color) / 0.04), 0 10px 30px -18px hsl(var(--shadow-color) / 0.25)",
        "card-hover":
          "0 2px 4px hsl(var(--shadow-color) / 0.05), 0 24px 48px -24px hsl(var(--shadow-color) / 0.28)",
        "focus-ring":
          "0 0 0 2px hsl(var(--background)), 0 0 0 4px hsl(var(--ring))",
      },
      keyframes: {
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
        "soft-pulse": {
          "0%,100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        "caret-blink": "caret-blink 1.25s ease-out infinite",
        "soft-pulse": "soft-pulse 3s ease-in-out infinite",
      },
      backgroundImage: {
        "dot-grid":
          "radial-gradient(circle at 1px 1px, hsl(var(--foreground) / 0.09) 1px, transparent 0)",
      },
    },
  },
  plugins: [animate],
} satisfies Config;

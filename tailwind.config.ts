import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const tokens = [
  "bg", "surface", "surface-alt",
  "ink", "ink-soft", "ink-muted", "ink-subtle", "ink-faint",
  "rule", "border-strong",
  "primary", "primary-pressed", "primary-soft", "primary-line", "primary-tint", "primary-wash", "on-primary",
  "brass", "brass-text", "hope", "hope-tint",
  "secure", "secure-tint", "caution", "caution-tint", "critical", "critical-tint",
  "info", "info-tint", "prohibited", "prohibited-tint",
  "fx-home", "fx-host",
  "board-bg", "board-flap", "board-seam", "board-ink", "board-muted", "board-amber", "board-go", "board-stop", "board-glow",
] as const;

const colors = {
  ...Object.fromEntries(tokens.map((t) => [t, `var(--${t})`])),
  // Terminal colours: set per section by [data-terminal] (see lib/terminals.ts).
  zone: {
    accent: "var(--zone-accent)",
    deep: "var(--zone-deep)",
    soft: "var(--zone-soft)",
    "chip-bg": "var(--zone-chip-bg)",
    "chip-text": "var(--zone-chip-text)",
  },
};

const serif = "var(--font-serif), Georgia, serif";
const sans = "var(--font-sans), system-ui, sans-serif";
const board = "var(--font-board), Impact, sans-serif";
const boardMono = "var(--font-board-mono), ui-monospace, monospace";

// Figma text styles → utilities (e.g. `heading-1`, `board-row`).
const typeStyles: Record<string, Record<string, string>> = {
  ".display-runway": { fontFamily: serif, fontWeight: "600", fontSize: "56px", lineHeight: "64px", letterSpacing: "-1px", fontVariantNumeric: "tabular-nums" },
  ".heading-1": { fontFamily: serif, fontWeight: "600", fontSize: "34px", lineHeight: "42px", letterSpacing: "-0.4px" },
  ".heading-2": { fontFamily: serif, fontWeight: "600", fontSize: "26px", lineHeight: "34px", letterSpacing: "-0.2px" },
  ".heading-3": { fontFamily: serif, fontWeight: "600", fontSize: "20px", lineHeight: "28px" },
  ".figure-l": { fontFamily: serif, fontWeight: "600", fontSize: "24px", lineHeight: "32px", fontVariantNumeric: "tabular-nums" },
  ".figure-m": { fontFamily: sans, fontWeight: "600", fontSize: "16px", lineHeight: "24px", fontVariantNumeric: "tabular-nums" },
  ".title": { fontFamily: sans, fontWeight: "600", fontSize: "17px", lineHeight: "24px" },
  ".body": { fontFamily: sans, fontWeight: "400", fontSize: "16px", lineHeight: "24px" },
  ".body-sm": { fontFamily: sans, fontWeight: "400", fontSize: "14px", lineHeight: "20px" },
  ".body-sm-strong": { fontFamily: sans, fontWeight: "600", fontSize: "14px", lineHeight: "20px" },
  ".caption": { fontFamily: sans, fontWeight: "400", fontSize: "12px", lineHeight: "16px" },
  ".caption-strong": { fontFamily: sans, fontWeight: "600", fontSize: "12px", lineHeight: "16px" },
  // Labels are sentence case; only the airport boards (board-*) use capitals.
  ".overline": { fontFamily: sans, fontWeight: "600", fontSize: "12px", lineHeight: "16px", letterSpacing: "0" },
  ".mono": { fontFamily: boardMono, fontWeight: "400", fontSize: "13px", lineHeight: "20px" },
  ".board-digit-l": { fontFamily: board, fontWeight: "800", fontSize: "76px", lineHeight: "80px" },
  ".board-digit-s": { fontFamily: board, fontWeight: "800", fontSize: "30px", lineHeight: "32px" },
  ".board-heading": { fontFamily: board, fontWeight: "700", fontSize: "28px", lineHeight: "32px", letterSpacing: "0.56px", textTransform: "uppercase" },
  ".board-row": { fontFamily: boardMono, fontWeight: "700", fontSize: "13px", lineHeight: "20px", letterSpacing: "0.52px", textTransform: "uppercase" },
  ".board-label": { fontFamily: boardMono, fontWeight: "500", fontSize: "10px", lineHeight: "14px", letterSpacing: "0.06em", textTransform: "uppercase" },
};

const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors,
      spacing: {
        "space-4": "var(--space-4)",
        "space-8": "var(--space-8)",
        "space-12": "var(--space-12)",
        "space-16": "var(--space-16)",
        "space-20": "var(--space-20)",
        "space-24": "var(--space-24)",
        "space-32": "var(--space-32)",
        "space-48": "var(--space-48)",
        "space-64": "var(--space-64)",
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        pill: "var(--radius-pill)",
      },
      boxShadow: {
        "level-1": "0 1px 2px rgba(27,43,51,0.05), 0 4px 12px rgba(27,43,51,0.04)",
        "level-2": "0 6px 16px rgba(27,43,51,0.08)",
        "level-3": "0 16px 40px rgba(27,43,51,0.14)",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        board: ["var(--font-board)", "Impact", "sans-serif"],
        "board-mono": ["var(--font-board-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [
    plugin(({ addUtilities }) => {
      addUtilities(typeStyles);
    }),
  ],
};
export default config;

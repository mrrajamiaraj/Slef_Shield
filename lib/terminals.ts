/**
 * Terminal map: each section of the app is an airport "terminal" with a gate and its own colour.
 * Zone colours are for wayfinding and mood only — never for status, never for primary buttons.
 * The colours themselves live in app/globals.css as --zone-* tokens under [data-terminal].
 */

export type TerminalId =
  | "home"
  | "plan"
  | "scenarios"
  | "actions"
  | "recovery"
  | "credit"
  | "assistant"
  | "settings"
  | "family";

export type Terminal = {
  id: TerminalId;
  /** Gate letter, or a symbol for terminals outside the lettered run. */
  gate: string;
  label: string;
  /** Route prefixes served by this terminal (empty for the assistant drawer). */
  routes: string[];
  /** The feeling the colour is chosen for. */
  feeling: string;
  /** Psychology note for the design review. */
  why: string;
};

export const terminals: Terminal[] = [
  { id: "home", gate: "A", label: "Home", routes: ["/dashboard"], feeling: "Optimism", why: "Warm amber: a hopeful start to the day." },
  { id: "plan", gate: "B", label: "Plan", routes: ["/plan"], feeling: "Clarity", why: "Teal: calm, balanced and organised." },
  { id: "scenarios", gate: "C", label: "Scenarios", routes: ["/scenarios"], feeling: "Foresight", why: "Indigo: thoughtful, looking ahead." },
  { id: "actions", gate: "D", label: "Action centre", routes: ["/actions"], feeling: "Decisiveness", why: "Vermilion: energy to decide and act." },
  { id: "recovery", gate: "E", label: "Recovery", routes: ["/recovery"], feeling: "Calm and care", why: "Lavender: soothing, the gentlest zone." },
  { id: "credit", gate: "F", label: "Credit", routes: ["/credit"], feeling: "Growth", why: "Green: steady progress over time." },
  { id: "assistant", gate: "G", label: "Assistant", routes: [], feeling: "Trust", why: "Sky blue: dependable, open conversation." },
  { id: "settings", gate: "H", label: "Settings", routes: ["/settings", "/admin"], feeling: "Control", why: "Slate: neutral, in-charge, no distraction." },
  { id: "family", gate: "♥", label: "Family", routes: ["/family"], feeling: "Warmth", why: "Coral: closeness to home." },
];

const byId = Object.fromEntries(terminals.map((t) => [t.id, t])) as Record<TerminalId, Terminal>;

export function terminal(id: TerminalId): Terminal {
  return byId[id];
}

/** The terminal for a route; Home when nothing matches. */
export function getTerminal(pathname: string): Terminal {
  return (
    terminals.find((t) => t.routes.some((r) => pathname === r || pathname.startsWith(`${r}/`))) ?? byId.home
  );
}

/** Lettered gates in sidebar order: A–G in the main list, H (Settings) at the foot. */
export const sidebarTerminals = terminals.filter((t) => /^[A-H]$/.test(t.gate));

/** "Terminal B · Plan" — or "Family terminal" for the unlettered gate. */
export function terminalName(t: Terminal): string {
  return /^[A-Z]$/.test(t.gate) ? `Terminal ${t.gate} · ${t.label}` : `${t.label} terminal`;
}

/**
 * Hex values for the design-review swatches on /components only. The app reads the CSS tokens;
 * keep this in step with the [data-terminal] blocks in app/globals.css.
 */
export const terminalPalette: Record<TerminalId, Record<"light" | "dark", { accent: string; deep: string; soft: string }>> = {
  home: { light: { accent: "#E08A00", deep: "#9A5B00", soft: "#FFF2D6" }, dark: { accent: "#FFB547", deep: "#FFC979", soft: "#3A2C12" } },
  plan: { light: { accent: "#0E8A7E", deep: "#0B6159", soft: "#DDF3EF" }, dark: { accent: "#3FC7B8", deep: "#6FD9CC", soft: "#10302D" } },
  scenarios: { light: { accent: "#5048C8", deep: "#3B349B", soft: "#E9E8FB" }, dark: { accent: "#8F88F0", deep: "#B0AAF6", soft: "#22203F" } },
  actions: { light: { accent: "#D2411F", deep: "#A32C15", soft: "#FFE5DC" }, dark: { accent: "#FF7A55", deep: "#FF9C7F", soft: "#3D1D15" } },
  recovery: { light: { accent: "#8E6BD1", deep: "#5E4398", soft: "#F1EBFA" }, dark: { accent: "#B79BEB", deep: "#CDB8F3", soft: "#2B2340" } },
  credit: { light: { accent: "#2F9447", deep: "#1F6B32", soft: "#E3F4E4" }, dark: { accent: "#6BCB7E", deep: "#8FDB9D", soft: "#16301C" } },
  assistant: { light: { accent: "#2A7BD3", deep: "#1D5BA0", soft: "#E3EFFC" }, dark: { accent: "#6AAEF5", deep: "#93C4F8", soft: "#142A42" } },
  settings: { light: { accent: "#64708A", deep: "#454E62", soft: "#ECEEF2" }, dark: { accent: "#9AA5BD", deep: "#B8C1D4", soft: "#252A36" } },
  family: { light: { accent: "#E0654B", deep: "#A8442F", soft: "#FFE9E2" }, dark: { accent: "#FF8F78", deep: "#FFB09F", soft: "#3A1E18" } },
};

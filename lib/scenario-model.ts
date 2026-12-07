import { combineOptions, scenarios, type Scenario } from "./mock-data";

export const MONTHS = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
export const ALERT = 3;

/**
 * "Earnings stop for N weeks" anchors from the design (runway months, short by CAD,
 * 12 month-end balances in CAD thousands). Other week counts interpolate linearly between
 * anchors and extend the nearest segment outside 4–12.
 */
const anchors = [
  { weeks: 4, runway: 4.1, short: 0, line: [11.5, 3.9, 2.9, 2.6, 1.4, 2.5, 3.6, 4.0, 4.4, -2.2, -1.4, -0.6] },
  { weeks: 8, runway: 3.4, short: 410, line: [11.5, 3.4, 2.1, 1.2, -0.4, 0.6, 1.7, 2.1, 2.5, -4.1, -3.3, -2.5] },
  { weeks: 12, runway: 2.6, short: 1120, line: [11.5, 3.0, 1.2, -1.1, -2.4, -1.4, -0.3, 0.1, 0.5, -6.1, -5.3, -4.5] },
];

function lerp(weeks: number, pick: (a: (typeof anchors)[number]) => number) {
  const i = weeks <= 8 ? 0 : 1; // segment 4–8 or 8–12 (extended beyond the ends)
  const a = anchors[i];
  const b = anchors[i + 1];
  const t = (weeks - a.weeks) / (b.weeks - a.weeks);
  return pick(a) + (pick(b) - pick(a)) * t;
}

const round1 = (v: number) => Math.round(v * 10) / 10;

/** Titles for the console, by scenario. */
const titles: Record<string, (w: number) => string> = {
  S05: (w) => `Earnings stop for ${w} weeks`,
  S02: (w) => `Money from home is held up for ${w} weeks`,
  S01: (w) => `The taka keeps falling for ${w} weeks`,
  S08: (w) => `A lockdown lasts ${w} weeks`,
  S06: (w) => `You’re too ill to work for ${w} weeks`,
  S07: (w) => `Your scholarship pauses for ${w} weeks`,
  S09: (w) => `Family income drops for ${w} weeks`,
  S03: (w) => `Energy prices stay high for ${w} weeks`,
  S04: (w) => `Tuition rises, felt over ${w} weeks`,
  S10: (w) => `No job for ${w} weeks after you graduate`,
};
export const scenarioTitle = (s: Scenario, weeks: number) => (titles[s.id] ?? ((w: number) => `${s.name} for ${w} weeks`))(weeks);

export type Outcome = {
  runway: number;
  short: number;
  /** "Nothing missed", "15 Apr rent", "1 Mar rent"… */
  missed: string;
  line: number[];
  tone: "secure" | "caution" | "critical";
  pill: string;
};

/**
 * Runway, shortfall and 12-month line for a scenario. S05 uses the design's anchors exactly;
 * other scenarios use the same shape, shifted so the usual week count gives the library figure.
 * Each combined shock lowers runway by its `extra` months and the line by 1.2k per month.
 */
export function outcome(s: Scenario, weeks: number, combined: string[]): Outcome {
  const extra = combineOptions.filter((c) => combined.includes(c.id) && c.id !== s.id).reduce((a, c) => a + c.extra, 0);
  const base = lerp(weeks, (a) => a.runway);
  const offset = s.id === "S05" ? 0 : s.runway - lerp(s.defaults.weeks, (a) => a.runway);
  const runway = Math.max(0, round1(base + offset + extra));
  const lineShift = (offset + extra) * 1.2;
  const line = anchors[0].line.map((_, m) => round1(m === 0 ? lerp(weeks, (a) => a.line[0]) : lerp(weeks, (a) => a.line[m]) + lineShift));

  // First rent missed: the first month (Jan–Aug) that ends below zero.
  const miss = line.findIndex((v, m) => m >= 1 && m <= 8 && v < 0);
  const missed = miss < 0 ? "Nothing missed" : MONTHS[miss] === "Apr" ? "15 Apr rent" : `1 ${MONTHS[miss]} rent`;

  let short = 0;
  if (miss >= 0) {
    if (s.id === "S05" && extra === 0) short = lerp(weeks, (a) => a.short);
    else short = Math.max(...line.slice(1, 9).map((v) => -v)) * 1000;
    short = Math.max(0, Math.round(short / 10) * 10);
  }

  const tone = runway < ALERT ? "critical" : runway < 3.5 ? "caution" : "secure";
  const pill = tone === "critical" ? "Below 3 months" : tone === "caution" ? "Just above 3 months" : "Above your alert line";
  return { runway, short, missed, line, tone, pill };
}

/** The ghost line for a chosen response: runway gain spread across the months after this one. */
export const withGain = (line: number[], gain: number) => line.map((v, i) => (i === 0 ? v : round1(v + gain * 1.2)));

export const scenarioById = (id: string) => scenarios.find((s) => s.id === id);

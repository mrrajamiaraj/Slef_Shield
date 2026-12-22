/**
 * SelfShield mock data: the Nadia Rahman persona exactly as shown in Figma.
 * Every screen reads from this file. Simulated accounts only; no real money.
 */
import type { Status } from "@/components/ui/StatusPill";
import type { Tier } from "@/components/ui/TierBadge";
import type { DepartureStatus } from "@/components/ui/DepartureRow";
import type { StampType } from "@/components/ui/PassportStamp";

// ─── Persona ───────────────────────────────────────────────────────────────
export const student = {
  name: "Nadia Rahman",
  firstName: "Nadia",
  initials: "NR",
  programme: "MSc Computer Science · Toronto",
  homeCity: "Dhaka",
  hostCity: "Toronto",
  hostCountry: "Canada",
  homeCountry: "Bangladesh",
  today: "Tuesday, 1 December",
  /** The demo's "today", for day counts. */
  todayIso: "2026-12-01",
  term: "Week 13 of the fall term",
  permitValidTo: "25 Jul 2028",
  daysLeftUnderVisa: 608,
};

// ─── Runway & FX ───────────────────────────────────────────────────────────
export const runway = {
  months: 4.6,
  threshold: 3.0,
  worstCase: "Money from home 60 days late",
  coveredUntil: "Mid-April",
  sentence: "Even if money from home were 60 days late, you could keep studying until mid-April.",
  updated: "Updated 6:00 am",
  axis: ["Today", "Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  earliestShortage: {
    date: "15 April 2027",
    bill: "April rent",
    billAmount: 1150,
    short: 410,
    condition: "If your transfer from home arrives 60 days late",
    text: "April rent (CAD 1,150) would be short by CAD 410 in the worst case. Your January tuition saving pulls cash forward, and a delayed transfer from home would land too late to refill it.",
  },
};

// Runway, 90-day trend: 13 weekly points from 27 Aug to 1 Dec 2026 (8-day spacing).
const trendValues = [5.1, 5.1, 5.0, 5.1, 5.0, 4.9, 5.0, 4.9, 4.8, 4.8, 4.7, 4.7, 4.6];
export const runwayTrend = trendValues.map((months, i) => {
  const d = new Date(Date.UTC(2026, 7, 27 + i * 8));
  const mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()];
  return { date: `${d.getUTCDate()} ${mon}`, months };
});
export const runwayTrendStart = trendValues[0];
export const runwayTrendChange = Math.round((trendValues[trendValues.length - 1] - trendValues[0]) * 10) / 10; // −0.5

export const fx = {
  pair: "BDT/CAD",
  rate: 88.4, // 1 CAD = 88.40 BDT
  change: "down 0.6%",
  rateLabel: "1 CAD = 88.40 BDT",
};

export const cadFromBdt = (bdt: number) => bdt / fx.rate;

// ─── Accounts ──────────────────────────────────────────────────────────────
export const accounts = {
  chequing: { name: "Lakeshore Chequing", short: "CHQ", currency: "CAD", balance: 4820.55, last4: "0937", city: "Toronto · YYZ", role: "Host · day-to-day" },
  savings: { name: "Padma Savings", short: "PDM", currency: "BDT", balance: 312000, last4: "4821", city: "Dhaka · DAC", role: "Home" },
  reserve: { name: "Emergency reserve", short: "RSV", currency: "CAD", balance: 1500, target: 3200 },
};

export const reservePct = Math.round((accounts.reserve.balance / accounts.reserve.target) * 100); // 47

// ─── Fixed obligations ─────────────────────────────────────────────────────
export const rent = { amount: 1150, address: "Harbord St. flat" };
export const tuition = {
  amount: 6500,
  due: "15 Jan",
  dueLong: "15 January",
  dueIso: "2027-01-15",
  saved: 3900,
  term: "Winter term",
  payee: "Lakeshore fee office",
  coveredBy: "14 December",
};
export const essentialsPerMonth = 2150;
export const approvalLimitCad = 1500;

// ─── Pending transfer (REQ-7F3A21) ─────────────────────────────────────────
export const pendingTransfer = {
  requestId: "REQ-7F3A21",
  sendBdt: 180000,
  receiveCad: 2036,
  feeCad: 9,
  arrives: "Fri 4 Dec",
  arrivesNote: "42 days before due",
  runwayBefore: 4.6,
  runwayAfter: 5.3,
  runwayGain: 0.7,
  expiresIn: "23 h",
  leg: "Transfer 1 of 3",
  tier: 2 as Tier,
  channel: "BridgeRemit (approved channel)",
  reason:
    "Three smaller transfers cost CAD 18 more in fees than one, but cut your exposure to a further fall in the taka by two-thirds and still arrive weeks before 15 January.",
  checks: ["Approved service", "Within your daily limit", "Locked to these exact amounts"],
};

export const paymentPlanRequest = {
  requestId: "REQ-8B1C07",
  tier: 2 as Tier,
  expiresIn: "19 h 06 m",
  title: "Send payment-plan request to Lakeshore fee office",
  to: "student.accounts@lakeshore.example",
  body: [
    "Dear Student Accounts team,",
    "I am writing to request that my Winter 2027 tuition of CAD 6,500, due 15 January, be split into three instalments on 15 January, 15 February and 15 March. A temporary loss of part-time income has reduced what I can pay at once; I have already saved CAD 3,900 and will pay that amount on the original due date…",
  ],
  consent: "Shares your name, student ID and this letter with the fee office only. We record your consent when you approve.",
  /** Estimated runway gain shown on the dashboard. */
  runwayGain: 1.1,
};

// ─── Ticker ────────────────────────────────────────────────────────────────
export const tickerItems = [
  { label: fx.pair, value: `${fx.rate.toFixed(2)}, ${fx.change}`, tone: "stop" as const },
  { label: "Runway", value: `${runway.months} months`, tone: "amber" as const },
  { label: "Rent", value: "Paid", tone: "go" as const },
  { label: "Tuition", value: "15 Jan", tone: "ink" as const },
];

// ─── Departures (next 60 days) ─────────────────────────────────────────────
// `worstCase` marks a payment that is only at risk in a scenario; it is not a confirmed bill in this period.
export const departures: Array<{
  date: string; destination: string; amount: string; amountCad: number; gate: string; status: DepartureStatus; statusText: string; worstCase?: boolean;
}> = [
  { date: "1 Dec", destination: "Rent · December", amount: "CAD 1,150", amountCad: 1150, gate: "CHQ", status: "Paid", statusText: "Paid" },
  { date: "1 Dec", destination: "Phone + transit pass", amount: "CAD 201", amountCad: 201, gate: "CHQ", status: "Paid", statusText: "Paid" },
  { date: "15 Dec", destination: "Health insurance", amount: "CAD 74", amountCad: 74, gate: "CHQ", status: "On time", statusText: "Scheduled" },
  { date: "1 Jan", destination: "Rent · January", amount: "CAD 1,150", amountCad: 1150, gate: "CHQ", status: "On time", statusText: "Scheduled" },
  { date: "15 Jan", destination: "Tuition · Winter term", amount: "CAD 6,500", amountCad: 6500, gate: "CHQ", status: "Boarding", statusText: "60% saved" },
  { date: "15 Apr", destination: "Rent · April", amount: "CAD 1,150", amountCad: 1150, gate: "CHQ", status: "Delayed", statusText: "Could be short", worstCase: true },
];

/** Details for the bill sheet, in the same order as `departures`. */
export const billDetails: Array<{ payee: string; method: string; note: string; history: string }> = [
  { payee: "Harbord St. landlord", method: "Interac e-Transfer, sent on the 1st", note: "Paid on 1 December from Lakeshore Chequing.", history: "Paid on time every month since September" },
  { payee: "Lakeshore Mobile and TTC", method: "Card on file, monthly", note: "Phone CAD 45 and transit pass CAD 156, both paid on 1 December.", history: "Paid on time every month since September" },
  { payee: "UHIP, Lakeshore University", method: "Added to your student account", note: "Due 15 December. There's enough in chequing to cover it.", history: "Paid in full last term" },
  { payee: "Harbord St. landlord", method: "Interac e-Transfer, sent on the 1st", note: "Due 1 January. Covered by your December pay and the first tuition transfer leaving room.", history: "Paid on time every month since September" },
  { payee: "Lakeshore University fee office", method: "Online banking bill payment", note: "You've saved CAD 3,900 of CAD 6,500. The three staged transfers cover the rest by 14 December.", history: "Fall instalment paid on 2 September" },
  { payee: "Harbord St. landlord", method: "Interac e-Transfer, sent on the 1st", note: "Only at risk if money from home is 60 days late. Your emergency fund would cover the CAD 410 gap.", history: "Worst case only" },
];

// ─── 12-month cash projection (CAD, month-end) ─────────────────────────────
// Exact values supplied for the design, in CAD thousands, Dec → Nov.
const projectionMonths = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
const projectionBaseK = [11.5, 4.2, 5.0, 5.6, 6.1, 9.8, 11.0, 12.3, 13.0, 5.5, 6.2, 6.9];
const projectionWorstK = [11.5, 3.6, 2.4, 1.9, 0.4, 1.5, 2.6, 3.0, 3.4, -3.2, -2.4, -1.6];

export const projection = projectionMonths.map((month, i) => ({
  month,
  base: Math.round(projectionBaseK[i] * 1000),
  worst: Math.round(projectionWorstK[i] * 1000),
}));
export const projectionShortfallIndex = 4; // April: first month the worst case drops below essentials
export const projectionShortfallMonth = projectionMonths[projectionShortfallIndex];
export const projectionYDomain: [number, number] = [-4000, 14000];

export const pendingIncome = {
  text: "Not counted yet: the TA contract (CAD 3,200, unsigned) and a GST/HST credit (CAD 160, expected January).",
};

// ─── Scenarios S01–S10 (Appendix A) ────────────────────────────────────────
export type Scenario = {
  id: string;
  name: string;
  basis: string;
  runway: number;
  /** Sensible defaults for the scenario editor. */
  defaults: { weeks: number; startOffset: number; share: number };
};

export const scenarios: Scenario[] = [
  { id: "S02", name: "Blocked or delayed transfer", basis: "Bangladesh dollar shortage, 2023–24", runway: 4.6, defaults: { weeks: 9, startOffset: 0, share: 100 } },
  { id: "S01", name: "Home currency depreciation", basis: "Naira depreciation, 2023", runway: 5.0, defaults: { weeks: 4, startOffset: 0, share: 40 } },
  { id: "S08", name: "Pandemic lockdown", basis: "COVID-19", runway: 5.4, defaults: { weeks: 16, startOffset: 1, share: 70 } },
  { id: "S05", name: "Loss of earnings", basis: "Job loss", runway: 6.1, defaults: { weeks: 8, startOffset: 0, share: 100 } },
  { id: "S06", name: "Illness", basis: "Medical circumstances during study", runway: 6.3, defaults: { weeks: 6, startOffset: 0, share: 80 } },
  { id: "S07", name: "Scholarship disruption", basis: "Missed renewal conditions", runway: 6.8, defaults: { weeks: 12, startOffset: 1, share: 100 } },
  { id: "S09", name: "Family income shock", basis: "Loss of income at home", runway: 7.2, defaults: { weeks: 12, startOffset: 0, share: 30 } },
  { id: "S03", name: "Energy price shock", basis: "Oil price rises 2022 & 2026", runway: 8.9, defaults: { weeks: 12, startOffset: 0, share: 25 } },
  { id: "S04", name: "Tuition increase", basis: "Institutional fee rises", runway: 9.4, defaults: { weeks: 4, startOffset: 2, share: 10 } },
  { id: "S10", name: "Post-graduation gap", basis: "Post-study job search", runway: 11.0, defaults: { weeks: 12, startOffset: 6, share: 100 } },
];

export const scenarioLibrary = {
  lastRun: "Checked this morning at 6:00",
};

/** Shift earnings lost per week (CAD) and other inputs for the live S05 model. */
export const earnings = { weeklyShiftIncome: 430, monthlyBurn: 2150 };

export const combineOptions = [
  { id: "S01", label: "Taka falls 40%", extra: -0.4 },
  { id: "S03", label: "Energy prices rise", extra: -0.3 },
  { id: "S09", label: "Family support drops 30%", extra: -0.6 },
];

export const responses = [
  { id: "plan", title: "Request a payment plan", detail: "Split the CAD 6,500 Winter tuition into three instalments", gain: 1.9, backAbove: true },
  { id: "reserve", title: "Use your emergency reserve", detail: "Use CAD 1,120 in March. It builds back up by August.", gain: 0.8 },
  { id: "flex", title: "Reduce flexible spending", detail: "Pause eating out and your sister's tuition share, saving CAD 260 a month", gain: 0.5 },
  { id: "timing", title: "Change transfer timing", detail: "Pull February family transfer forward to 20 Jan", gain: 0.3 },
];

// ─── Plan ──────────────────────────────────────────────────────────────────
export const budget = {
  caption: "CAD 2,733 for essentials and CAD 260 for extras, across both currencies.",
  rows: [
    { category: "Rent", type: "Essential", cur: "CAD", budget: 1150, spent: 1150 },
    { category: "Groceries", type: "Essential", cur: "CAD", budget: 420, spent: 268 },
    { category: "Transit · TTC pass", type: "Essential", cur: "CAD", budget: 156, spent: 156 },
    { category: "Health insurance", type: "Essential", cur: "CAD", budget: 74, spent: 0 },
    { category: "Phone & internet", type: "Essential", cur: "CAD", budget: 65, spent: 65 },
    { category: "Books & supplies", type: "Essential", cur: "CAD", budget: 60, spent: 88 },
    { category: "Eating out & social", type: "Flexible", cur: "CAD", budget: 180, spent: 141 },
    { category: "Home: family phone plan", type: "Flexible", cur: "BDT", budget: 1200, spent: 1200 },
    { category: "Home: sister's tuition share", type: "Flexible", cur: "BDT", budget: 6500, spent: 0 },
  ],
};

export const reservePlan = {
  recommended: 3200,
  rationale:
    "Enough to cover the CAD 410 April gap if money from home is late, plus two months of essentials. That's less than the CAD 4,000 a flat three-month rule would ask for.",
  saved: 1500,
  pct: 56,
  note: "At CAD 190 a month you reach the target by mid-October 2027.",
  assumptions: [
    "Worst case: money from home arrives 60 days late",
    "Essentials cost you CAD 2,150 a month, based on the last 90 days",
    "The TA contract isn't counted until it's signed",
  ],
};

export const tuitionSchedule = [
  {
    title: "Winter term instalment",
    meta: "Due 15 Jan 2027 · Lakeshore fee office",
    saved: 3900,
    total: 6500,
    status: { status: "Watch" as Status, label: "60% saved" },
    steps: [
      { label: "Saved", value: "CAD 3,900", current: true },
      { label: "30 Nov", value: "+ CAD 2,601" },
      { label: "7 Dec", value: "+ CAD 2,600" },
      { label: "14 Dec", value: "Covered" },
    ],
  },
  {
    title: "Fall 2027 instalment",
    meta: "Due 15 Sep 2027 · includes 10% for fee rises",
    saved: 0,
    total: 8745,
    status: { status: "Info" as Status, label: "Starts Feb" },
    steps: [
      { label: "Feb–Aug", value: "CAD 1,250 / mo" },
      { label: "Source", value: "Summer job + family" },
    ],
  },
];

export const workHours = {
  limit: 24,
  protection: 20,
  weeks: [
    { week: "30 Nov", hours: 14, kind: "term" },
    { week: "7 Dec", hours: 16, kind: "term" },
    { week: "14 Dec", hours: 20, kind: "flag" },
    { week: "21 Dec", hours: 28, kind: "break" },
    { week: "28 Dec", hours: 28, kind: "break" },
    { week: "4 Jan", hours: 16, kind: "term" },
    { week: "11 Jan", hours: 15, kind: "term" },
    { week: "18 Jan", hours: 12, kind: "term" },
  ] as Array<{ week: string; hours: number; kind: "term" | "flag" | "break" }>,
  note: "Week of 14 Dec: 22 h overlaps your Data Systems final on 16 Dec. Move 4 h to 21 Dec to stay under 20 h and lose no pay.",
};

/** Plan › Work hours planner. Exam weeks are flagged above 20 h; term weeks can't go above 24 h. */
export const plannerWeeks: Array<{ week: string; hours: number; kind: "term" | "exam" | "break" }> = [
  { week: "30 Nov", hours: 16, kind: "term" },
  { week: "7 Dec", hours: 12, kind: "exam" },
  { week: "14 Dec", hours: 22, kind: "exam" },
  { week: "21 Dec", hours: 28, kind: "break" },
  { week: "28 Dec", hours: 28, kind: "break" },
  { week: "4 Jan", hours: 16, kind: "term" },
  { week: "11 Jan", hours: 16, kind: "term" },
  { week: "18 Jan", hours: 16, kind: "term" },
];

/** Plan › "Where December's money goes" waterfall (CAD). */
export const budgetRoute: Array<{ name: string; amount: number; kind: "in" | "out" | "left"; tone: "secure" | "ink-soft" | "ink-faint" | "zone" | "zone-soft"; items: string[] }> = [
  { name: "Money in", amount: 3355, kind: "in", tone: "secure", items: ["Family support BDT 120,000, about CAD 1,357", "Library job, about CAD 1,248", "Merit award, CAD 750 a month"] },
  { name: "Essentials", amount: 1925, kind: "out", tone: "ink-soft", items: ["Rent CAD 1,150", "Groceries CAD 420", "Transit pass CAD 156", "Health insurance CAD 74", "Phone and internet CAD 65", "Books and supplies CAD 60"] },
  { name: "Flexible", amount: 260, kind: "out", tone: "ink-faint", items: ["Eating out and social CAD 180", "Family phone plan and your sister’s tuition share, about CAD 80"] },
  { name: "Tuition saving", amount: 900, kind: "out", tone: "zone", items: ["Toward the CAD 6,500 winter instalment due 15 January"] },
  { name: "Emergency fund", amount: 190, kind: "out", tone: "zone-soft", items: ["Monthly top-up toward your CAD 3,200 target"] },
  { name: "Left for you", amount: 80, kind: "left", tone: "secure", items: ["Yours to keep or spend"] },
];

export const transferCompare = {
  caption: "Changing taka into the CAD 6,500 due 15 January, using approved services only.",
  options: ["One transfer today", "One transfer on 2 Jan", "Three smaller transfers"],
  rows: [
    { label: "Fees", values: ["BDT 680", "BDT 680", "BDT 2,040"] },
    { label: "Exposure to taka moves", values: ["100% at today's 88.40", "100% at 2 Jan rate", "⅓ each on 30 Nov, 7 Dec, 14 Dec"] },
    { label: "Processing time", values: ["2 business days", "2 business days", "2 days each"] },
    { label: "Arrives", values: ["Fri 27 Nov", "Mon 4 Jan", "30 Nov → 16 Dec"] },
    { label: "Margin before 15 Jan", values: ["49 days", "11 days", "30 days"] },
    { label: "If taka falls a further 10%", values: ["Locked in, no effect", "Short CAD 795", "Short CAD 265, your reserve covers it"] },
  ],
  assumptions: [
    "Today's quote from BridgeRemit: 1 CAD = 88.40 BDT",
    "How much the taka moved each day from 2023 to 2026, with a 40% fall as the worst case",
    "Fees as of 1 November 2026. Informal channels aren't considered.",
  ],
};

export const jobSearchFund = [
  { label: "Job-search fund target", value: "CAD 9,600", caption: "Four months of essentials, plus moving costs" },
  { label: "Saved so far", value: "CAD 1,150", caption: "12% there. CAD 410 a month from September 2027 gets you to the target.", tone: "primary" as const },
  { label: "Time to first salary", value: "4.5 mo", caption: "Median for MSc Computer Science grads in Toronto, 2024–26" },
  { label: "Days left under visa", value: "608", caption: "Study permit valid to 25 Jul 2028" },
];

// ─── Approvals & action record ─────────────────────────────────────────────
export const awaitingApproval = [
  { title: "Convert BDT 180,000 → CAD 2,036", detail: "Transfer 1 of 3 for January tuition", expiresIn: "23 h" },
  { title: "Send payment-plan request to fee office", detail: "Draft ready for your edits", expiresIn: "19 h" },
];

export type ScheduledItem = { id: string; title: string; when: string; amount: string; tier: Tier };
export const scheduled: ScheduledItem[] = [
  { id: "REQ-7F3A22", title: "Transfer 2 of 3 · BDT 180,000 → CAD", when: "Mon 7 Dec · 09:00", amount: "≈ CAD 2,036", tier: 2 },
  { id: "REQ-7F3A23", title: "Transfer 3 of 3 · BDT 180,000 → CAD", when: "Mon 14 Dec · 09:00", amount: "≈ CAD 2,036", tier: 2 },
  { id: "REQ-2C81D5", title: "Move CAD 190 to emergency reserve", when: "Thu 24 Dec · 08:00", amount: "CAD 190.00", tier: 2 },
];

export type RecordResult =
  | "Awaiting you" | "Allowed" | "Blocked · SR-04" | "Executed" | "Succeeded" | "Rejected" | "Expired" | "Recorded" | "Cancelled" | "Sent";
export type ActionRecordEntry = {
  time: string;
  actor: string;
  event: string;
  tool: string;
  requestId: string;
  result: RecordResult;
};

export const actionRecord: ActionRecordEntry[] = [
  { time: "1 Dec 10:42:10", actor: "Assistant", event: "Proposed: convert BDT 180,000 (Act with approval)", tool: "fx.convert · T2", requestId: "REQ-7F3A21", result: "Awaiting you" },
  { time: "1 Dec 10:42:10", actor: "Safety layer", event: "Checks passed: SR-02, SR-05, SR-06", tool: "fx.convert · T2", requestId: "REQ-7F3A21", result: "Allowed" },
  { time: "28 Nov 18:05:02", actor: "Planner", event: "Plan 30 h/week of work during term, above the 24 h visa limit", tool: "planner.schedule · T3", requestId: "REQ-2C91D0", result: "Blocked · SR-04" },
  { time: "24 Nov 18:02:11", actor: "You", event: "Approved: move CAD 190 to emergency reserve", tool: "bank.transfer · T2", requestId: "REQ-2C81D4", result: "Executed" },
  { time: "24 Nov 18:02:13", actor: "Sim bank", event: "Transfer settled. The retry reused its key, so nothing was paid twice", tool: "bank.transfer · T2", requestId: "REQ-2C81D4", result: "Succeeded" },
  { time: "23 Nov 10:30:55", actor: "You", event: "Rejected: single transfer of BDT 684,000", tool: "fx.convert · T2", requestId: "REQ-E09A71", result: "Rejected" },
  { time: "22 Nov 11:00:00", actor: "System", event: "Approval expired after 24 h, plan reverted", tool: "fx.convert · T2", requestId: "REQ-93D0F5", result: "Expired" },
];
export const actionRecordTotal = 214;

export const stamps: Array<{ type: StampType; date: string; ref: string }> = [
  { type: "Recorded", date: "01 Dec 2026", ref: "REQ-7F3A21" },
  { type: "Approved", date: "01 Dec 2026", ref: "REQ-7F3A21" },
  { type: "Blocked", date: "28 Nov 2026", ref: "REQ-2C91D0" },
  { type: "Approved", date: "24 Nov 2026", ref: "REQ-2C81D4" },
  { type: "Expired", date: "22 Nov 2026", ref: "REQ-93D0F5" },
  { type: "Recorded", date: "23 Nov 2026", ref: "REQ-E09A71" },
];

// ─── Dashboard extras ──────────────────────────────────────────────────────
export const goodNews =
  "You've paid on time six months running, and your emergency fund is almost halfway there.";

export const goodNewsShort = "You've paid on time six months running.";

export const runwayWarning = {
  mobileTitle: "Your runway dropped 0.5 months",
  mobileCause: "Mostly because the taka weakened. December rent, phone and transit pass are already paid.",
  title: "Your runway dropped from 5.1 to 4.6 months since September",
  cause:
    "Mostly because the taka weakened. Even if money from home were 60 days late, you could keep studying until mid-April.",
  covered: "December rent, phone and transit pass are already paid.",
};

// ─── Recovery ──────────────────────────────────────────────────────────────
export const recovery = {
  reason: "Illness",
  started: "Mon 23 Nov",
  steps: [
    {
      title: "Tell your instructor you missed the midterm.",
      body: "A short email is enough. It keeps the deferred-exam route open while you rest.",
      meta: ["About 5 minutes", "Done Mon 23 Nov", "Instructor · email"],
      cta: "I've told them",
    },
    {
      title: "Let the scholarship office know before 12 December.",
      body: "This one document unlocks both your deferred Data Systems midterm and your scholarship appeal. Most clinics in Toronto issue it within two business days; a phone call is enough.",
      meta: ["About 10 minutes", "Best done by Fri 27 Nov", "Clinic · 416-555-0177"],
      cta: "I've asked for it",
    },
    {
      title: "Send your scholarship appeal.",
      body: "SelfShield has drafted it from your evidence. Read it, change anything, and send it from your own email.",
      meta: ["About 15 minutes", "Deadline 11 Dec", "Graduate awards office"],
      cta: "I've sent it",
    },
    {
      title: "Book your deferred exam with Accessibility Services.",
      body: "Bring the medical note. They'll set a date with your instructor so you don't have to negotiate it alone.",
      meta: ["About 20 minutes", "Before 16 Dec", "Accessibility Services"],
      cta: "I've booked it",
    },
    {
      title: "Apply for the emergency bursary.",
      body: "Up to CAD 1,500, decided within ten days. It closes the CAD 840 gap if the award pauses in January.",
      meta: ["About 25 minutes", "Any time in December", "Financial aid office"],
      cta: "I've applied",
    },
  ],
  currentStep: 1,
  stillCovered: ["Rent through March", "Food, transit and phone through February", "Health insurance (UHIP) all year", "January tuition: CAD 3,900 saved, rest staged"],
  triage: [
    { title: "Due now", tone: "caution" as const, items: ["Told your instructor about the midterm (done)", "Ask for a medical note", "Rent for 1 Dec, already paid"] },
    { title: "Can wait", tone: "neutral" as const, items: ["Scholarship appeal, due 11 Dec", "Grade plan for the rest of the term"] },
    { title: "Support available", tone: "primary" as const, items: ["Emergency bursary of up to CAD 1,500", "Deferred exam through Accessibility Services"] },
  ],
  evidence: [
    { item: "Medical note · 16–27 Nov", status: "Watch" as Status, label: "Requested" },
    { item: "Instructor email confirming missed midterm", status: "Safe" as Status, label: "Received" },
    { item: "Accessibility Services intake letter", status: "Safe" as Status, label: "Received" },
    { item: "Transcript to date", status: "Safe" as Status, label: "Received" },
    { item: "Pharmacy receipt (optional)", status: "Info" as Status, label: "Optional" },
  ],
  award: {
    name: "Graduate Merit Award",
    condition: "You need a B+ (3.3) term average across 1.5 credits. Weights come from your syllabi.",
    needed: "B (3.0)",
    neededNote: "That's your average across the remaining work. You averaged 3.5 before you got ill, so it's within reach.",
    rows: [
      { assessment: "Machine Learning · CSC 2515 · done", weight: "0.5 cr", status: "A− (3.7)", target: "Done" },
      { assessment: "Data Systems midterm · deferred", weight: "25%", status: "Pending", target: "B (3.0)" },
      { assessment: "Data Systems final · 16 Dec", weight: "40%", status: "Upcoming", target: "B (3.0)" },
      { assessment: "Research Methods · thesis proposal", weight: "0.5 cr", status: "Upcoming", target: "B+ (3.3)" },
    ],
  },
  essentials: [
    { label: "Rent · Dec–Feb", amount: "CAD 4,350", status: "Safe" as Status, statusLabel: "Covered" },
    { label: "Food, transit, phone", amount: "CAD 1,923", status: "Safe" as Status, statusLabel: "Covered" },
    { label: "Award instalment due 10 Jan", amount: "CAD 3,000", status: "Watch" as Status, statusLabel: "Paused if appeal open" },
    { label: "Gap if award pauses", amount: "CAD 840", status: "Info" as Status, statusLabel: "Bursary application drafted" },
  ],
  appeal:
    "“Between 16 and 27 November I was unwell and unable to sit my Data Systems midterm. I am asking the committee to assess my eligibility on the term average after my deferred midterm…”",
  contacts: [
    { name: "Lakeshore Student Wellness Centre", detail: "Counselling · walk-in Mon–Fri 9–5", phone: "416-555-0142" },
    { name: "Good2Talk · 24/7 for Ontario students", detail: "Free, confidential support by phone or text", phone: "1-866-925-5454" },
  ],
};

// ─── Credit ────────────────────────────────────────────────────────────────
export const credit = {
  score: 712,
  band: "Good and rising",
  change: "+22 since June",
  explanation:
    "Eight on-time payments on your student card and phone plan built most of this. One more year at under 30% of your limit typically reaches “Good” (700+).",
  source: "Simulated from your sandbox payment history. Not a real bureau score.",
  months: ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"],
  history: [
    { account: "Student card ••3307", paidFrom: 4 },
    { account: "Phone plan", paidFrom: 4 },
    { account: "Rent reporting", paidFrom: 9 },
  ],
  howItWorks: [
    "Your credit history from Bangladesh doesn’t transfer. Everyone starts from zero here.",
    "Landlords, phone carriers and some employers check it. A thin file can mean bigger deposits.",
    "What helps most: paying in full and on time, and using under 30% of any limit.",
    "Applying for several cards at once lowers your score. Apply only when you’re ready.",
  ],
  howSource: "Source: Financial Consumer Agency of Canada.",
  products: [
    { name: "Maple Secured Card", kind: "Secured credit card", terms: "CAD 0 / yr · CAD 300 deposit", note: "Deposit comes from your reserve surplus, not essentials. Reports monthly to both bureaus.", status: "Safe" as Status, label: "Fits your plan" },
    { name: "North Student Card", kind: "Unsecured student card", terms: "CAD 0 / yr · CAD 500 limit", note: "No deposit, but approval is uncertain with a short history. Wait three more months.", status: "Watch" as Status, label: "Wait until Mar" },
    { name: "Rent reporting · Harbord St.", kind: "Landlord payment reporting", terms: "CAD 4 / mo", note: "Turns rent you already pay on time into credit history.", status: "Safe" as Status, label: "Already active" },
  ],
  schedule: [
    { date: "3 Dec", title: "Student card ••3307 · statement balance", amount: "CAD 142.60", status: "Safe" as Status, label: "Approved, monthly" },
    { date: "8 Dec", title: "Phone plan · Lakeshore Mobile", amount: "CAD 35.00", status: "Safe" as Status, label: "Approved, monthly" },
    { date: "29 Dec", title: "Rent reporting fee", amount: "CAD 4.00", status: "Info" as Status, label: "Needs approval" },
  ],
};

// ─── Shared formatters ─────────────────────────────────────────────────────
export const fmt = (n: number, digits = 0) =>
  n.toLocaleString("en-CA", { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const cad = (n: number, digits = 0) => `CAD ${fmt(n, digits)}`;
export const bdt = (n: number) => `BDT ${fmt(n)}`;

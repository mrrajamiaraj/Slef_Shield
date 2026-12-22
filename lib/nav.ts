import type { IconName } from "@/components/ui/Icon";
import { awaitingApproval, student } from "./mock-data";
import type { TerminalId } from "./terminals";

export type NavEntry = { href: string; label: string; icon: IconName; terminal: TerminalId; count?: number };

/** Sidebar destinations in order. Settings sits at the foot; the Assistant opens from the header (⌘K). */
export const primaryNav: NavEntry[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard", terminal: "home" },
  { href: "/plan", label: "Plan", icon: "plan", terminal: "plan" },
  { href: "/scenarios", label: "Scenarios", icon: "scenarios", terminal: "scenarios" },
  { href: "/actions", label: "Action centre", icon: "actions", terminal: "actions", count: awaitingApproval.length },
  { href: "/recovery", label: "Recovery", icon: "recovery", terminal: "recovery" },
  { href: "/credit", label: "Credit", icon: "credit", terminal: "credit" },
];

/** Page titles and one-line purposes for the TopBar, keyed by route. */
export const pageMeta: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: `Good morning, ${student.firstName}`,
    subtitle: `${student.today} · ${student.term}`,
  },
  "/plan": {
    title: "Plan",
    subtitle: "Your budget, savings and work hours for December.",
  },
  "/scenarios": {
    title: "Scenarios",
    subtitle: "See what would happen if something went wrong, and what you could do about it.",
  },
  "/actions": {
    title: "Action centre",
    subtitle: "Nothing moves until you say so.",
  },
  "/recovery": {
    title: "Recovery",
    subtitle: "Started 23 November. We’ll take it one step at a time.",
  },
  "/credit": {
    title: "Credit",
    subtitle: "Build a Canadian credit history, one on-time payment at a time.",
  },
  "/settings": {
    title: "Settings",
    subtitle: "Limits, family sharing, notifications and your data.",
  },
};

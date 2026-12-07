import type { IconName } from "@/components/ui/Icon";
import { student } from "./mock-data";
import type { TerminalId } from "./terminals";

export type NavEntry = { href: string; label: string; icon: IconName; terminal: TerminalId; count?: number };

/** Gates A–F in order; the Assistant (G) and Settings (H) follow in the sidebar. */
export const primaryNav: NavEntry[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard", terminal: "home" },
  { href: "/plan", label: "Plan", icon: "plan", terminal: "plan" },
  { href: "/scenarios", label: "Scenarios", icon: "scenarios", terminal: "scenarios" },
  { href: "/actions", label: "Action centre", icon: "actions", terminal: "actions", count: 2 },
  { href: "/recovery", label: "Recovery", icon: "recovery", terminal: "recovery" },
  { href: "/credit", label: "Credit", icon: "credit", terminal: "credit" },
];

/** Page titles and one-line purposes for the TopBar, keyed by route. */
export const pageMeta: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: `Good morning, ${student.firstName}`,
    subtitle: `${student.today} · ${student.term} · Toronto, Canada`,
  },
  "/plan": {
    title: "Plan",
    subtitle: "Your monthly budget, reserve, tuition savings, hours and transfers · recommendations only until you accept",
  },
  "/scenarios": {
    title: "Scenarios",
    subtitle: "Stress-test your plan against real events · reproducible from the same inputs and seed",
  },
  "/actions": {
    title: "Action centre",
    subtitle: "Nothing touches your accounts until you approve it here · every step is recorded",
  },
  "/recovery": {
    title: "Recovery",
    subtitle: "Illness · started Mon 23 Nov · we’ll take this one step at a time",
  },
  "/credit": {
    title: "Credit",
    subtitle: "Build a Canadian credit history without risking your runway · SelfShield never applies for you",
  },
  "/settings": {
    title: "Settings",
    subtitle: "Limits, sharing, notifications and your data · every consent is recorded and can be withdrawn",
  },
};

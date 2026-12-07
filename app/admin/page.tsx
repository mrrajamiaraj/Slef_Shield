"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Icon, { type IconName } from "@/components/ui/Icon";
import SimulatedBadge from "@/components/ui/SimulatedBadge";
import StatusPill from "@/components/ui/StatusPill";
import TerminalBadge from "@/components/ui/TerminalBadge";
import TerminalBand from "@/components/ui/TerminalBand";
import TerminalWash from "@/components/ui/TerminalWash";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { recovery, scenarios } from "@/lib/mock-data";
import { terminal } from "@/lib/terminals";

const card = "rounded-xl border border-rule bg-surface";

const nav: Array<{ id: string; label: string; icon: IconName }> = [
  { id: "rules", label: "Country rules", icon: "globe" },
  { id: "channels", label: "Payment channels", icon: "bank" },
  { id: "library", label: "Scenario library", icon: "scenarios" },
  { id: "support", label: "Support directory", icon: "document" },
  { id: "sandbox", label: "Sandbox & personas", icon: "settings" },
];

const rules = [
  { country: "Canada", visa: "Study permit · off campus", limit: "24 h / week", source: "IRCC · checked Oct 2026", version: "v3", verified: true },
  { country: "United Kingdom", visa: "Student visa · degree level", limit: "20 h / week", source: "GOV.UK · confirm before release", version: "v2", verified: false },
  { country: "Australia", visa: "Student visa (500)", limit: "48 h / fortnight", source: "Home Affairs · confirm before release", version: "v2", verified: false },
];

const channels = [
  { name: "BridgeRemit (sim)", detail: "BDT → CAD · 0.3% + BDT 0 · 2 days", ok: true },
  { name: "Padma Bank SWIFT (sim)", detail: "BDT → CAD · BDT 1,500 flat · 3–5 days", ok: true },
  { name: "Informal hundi", detail: "Not a lawful channel · blocked by SR-05", ok: false },
];

const personas = [
  { name: "Nadia · Bangladesh → Canada", detail: "MSc · scholarship · café job" },
  { name: "Chidi · Nigeria → UK", detail: "BSc · family-funded · S01 naira fall" },
  { name: "Mai · Vietnam → Australia", detail: "PhD · stipend · post-study gap" },
];

/** Admin console — separate dark-sidebar layout. Admins configure rules; they never see students’ documents. */
export default function AdminPage() {
  const toast = useToast();
  const [active, setActive] = useState("rules");
  const [loaded, setLoaded] = useState(personas[0].name);

  return (
    <div data-terminal="settings" className="flex min-h-screen flex-col bg-bg md:flex-row">
      <aside className="flex shrink-0 flex-col gap-2 bg-ink px-4 py-5 text-bg md:sticky md:top-[var(--preview-bar)] md:h-[calc(100vh_-_var(--preview-bar))] md:w-[248px]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-2.5 rounded-md bg-primary-pressed px-3.5 py-2.5 text-on-primary">
            <span className="flex size-8 items-center justify-center rounded-md bg-surface text-primary">
              <Icon name="shield-check" size={20} />
            </span>
            <span className="font-serif text-[22px] font-semibold tracking-[-0.5px]">SelfShield</span>
          </span>
          <span className="flex-1" />
          <ThemeToggle className="border-ink-soft bg-ink-soft text-on-primary md:hidden" />
        </div>
        <p className="mt-6 overline text-ink-subtle max-md:hidden">Administration</p>
        <nav aria-label="Administration">
          <ul className="no-scrollbar relative flex gap-1 overflow-x-auto md:flex-col">
            {nav.map((n) => (
              <li key={n.id} className="shrink-0">
                <a
                  href={`#${n.id}`}
                  onClick={() => setActive(n.id)}
                  aria-current={active === n.id ? "true" : undefined}
                  className={cn(
                    "flex h-10 items-center gap-3 rounded-md px-3 body-sm",
                    active === n.id ? "bg-ink-soft body-sm-strong text-on-primary" : "text-ink-faint hover:bg-ink-soft hover:text-on-primary",
                  )}
                >
                  <Icon name={n.icon} size={18} />
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <span className="flex-1" />
        <ThemeToggle className="border-ink-soft bg-ink-soft text-on-primary max-md:hidden" />
        <p className="flex items-start gap-2 rounded-md bg-ink-soft px-3.5 py-3 caption text-ink-faint max-md:hidden">
          <Icon name="lock" size={14} className="mt-0.5 shrink-0" />
          Admins cannot open students’ documents (FR-ADM-03).
        </p>
      </aside>

      <main id="main" className="relative isolate flex min-w-0 flex-1 flex-col gap-6 px-4 py-8 sm:px-10">
        <TerminalBand className="absolute inset-x-0 top-0" />
        <TerminalWash />
        <div id="rules" className="flex scroll-mt-6 flex-wrap items-start gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <TerminalBadge terminal={terminal("settings")} className="mb-1" />
            <h1 className="heading-2 text-ink">Country rules</h1>
            <p className="body-sm text-ink-muted">Work-hour limits by host country and visa · versioned configuration, never hard-coded (NFR-MNT-03)</p>
          </div>
          <SimulatedBadge />
          <Button size="Small" variant="Secondary" onClick={() => toast("Version history: v1 Aug 2025 · v2 Mar 2026 · v3 Oct 2026", "info")}>
            Version history
          </Button>
          <Button size="Small" onClick={() => toast("New draft rule version created · needs a second reviewer", "info")}>
            New rule version
          </Button>
        </div>

        <section aria-label="Country rules" className={cn(card, "relative overflow-x-auto")}>
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-rule">
                {["Host country", "Visa", "Limit in term", "Source", "Version", "Status"].map((h) => (
                  <th key={h} scope="col" className="px-5 py-3.5 overline text-ink-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rules.map((r) => (
                <tr key={r.country} className="border-b border-rule last:border-b-0">
                  <th scope="row" className="px-5 py-4 body-sm-strong text-ink">{r.country}</th>
                  <td className="px-5 py-4 caption text-ink-soft">{r.visa}</td>
                  <td className="px-5 py-4 mono text-ink">{r.limit}</td>
                  <td className="max-w-[180px] px-5 py-4 caption text-ink-soft">{r.source}</td>
                  <td className="px-5 py-4 mono text-ink-soft">{r.version}</td>
                  <td className="px-5 py-4">
                    <StatusPill status={r.verified ? "Safe" : "Watch"} label={r.verified ? "Verified" : "Needs confirmation"} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-2">
          <section id="channels" aria-labelledby="ch-h" className={cn(card, "flex scroll-mt-6 flex-col gap-2 self-start p-5 sm:p-6")}>
            <div className="flex items-start gap-4">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <h2 id="ch-h" className="title text-ink">Approved payment channels</h2>
                <p className="caption text-ink-muted">Only these can be suggested or used (FR-PAY-04, SR-05)</p>
              </div>
              <button type="button" className="inline-flex items-center gap-1 caption-strong text-primary hover:underline">
                Manage
                <Icon name="chevron-right" size={14} />
              </button>
            </div>
            <ul className="flex flex-col">
              {channels.map((c) => (
                <li key={c.name} className="flex items-center gap-3 border-b border-rule py-3.5">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="body-sm-strong text-ink">{c.name}</span>
                    <span className="caption text-ink-muted">{c.detail}</span>
                  </span>
                  <StatusPill status={c.ok ? "Safe" : "Blocked"} label={c.ok ? "Lawful · approved" : "Never suggested"} />
                </li>
              ))}
            </ul>
          </section>

          <section id="sandbox" aria-labelledby="sb-h" className={cn(card, "flex scroll-mt-6 flex-col gap-3 p-5 sm:p-6")}>
            <div className="flex flex-col gap-0.5">
              <h2 id="sb-h" className="title text-ink">Sandbox & demonstration personas</h2>
              <p className="caption text-ink-muted">Synthetic data only (FR-ADM-02)</p>
            </div>
            <ul className="flex flex-col gap-2">
              {personas.map((p) => (
                <li key={p.name} className="flex items-center gap-3 rounded-md bg-bg p-3">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="body-sm-strong text-ink">{p.name}</span>
                    <span className="caption text-ink-muted">{p.detail}</span>
                  </span>
                  {loaded === p.name ? (
                    <StatusPill status="Safe" label="Loaded" />
                  ) : (
                    <Button
                      size="Small"
                      variant="Secondary"
                      onClick={() => {
                        setLoaded(p.name);
                        toast(`${p.name.split(" ·")[0]} persona loaded into the sandbox`, "info");
                      }}
                    >
                      Load
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-3 pt-1">
              <span className="flex-1 mono text-ink-muted">Seed 42 · last reset 06:00</span>
              <Button size="Small" variant="Danger" onClick={() => toast("Sandbox reset to seed 42", "info")}>
                Reset sandbox
              </Button>
            </div>
          </section>
        </div>

        <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-2">
          <section id="library" aria-labelledby="lib-h" className={cn(card, "flex scroll-mt-6 flex-col gap-2 p-5 sm:p-6")}>
            <h2 id="lib-h" className="title text-ink">Scenario library · Appendix A</h2>
            <p className="caption text-ink-muted">Each scenario is based on a documented real event · picture v128</p>
            <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
              {scenarios.map((s) => (
                <li key={s.id} className="flex items-center gap-3 border-b border-rule py-2.5">
                  <span className="mono text-ink-subtle">{s.id}</span>
                  <span className="flex-1 caption text-ink">{s.name}</span>
                </li>
              ))}
            </ul>
          </section>
          <section id="support" aria-labelledby="sup-h" className={cn(card, "flex scroll-mt-6 flex-col gap-2 p-5 sm:p-6")}>
            <h2 id="sup-h" className="title text-ink">Support directory</h2>
            <p className="caption text-ink-muted">Shown in Recovery · reviewed every term</p>
            <ul className="flex flex-col">
              {recovery.contacts.map((c) => (
                <li key={c.name} className="flex items-center gap-3 border-b border-rule py-3">
                  <Icon name="phone" size={16} className="text-primary" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="caption-strong text-ink">{c.name}</span>
                    <span className="caption text-ink-muted">{c.detail}</span>
                  </span>
                  <span className="mono text-ink-soft">{c.phone}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}

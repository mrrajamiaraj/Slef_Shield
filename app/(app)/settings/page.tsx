"use client";

import { useState, type ReactNode } from "react";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import Icon, { type IconName } from "@/components/ui/Icon";
import SettingRow from "@/components/ui/SettingRow";
import StatusPill from "@/components/ui/StatusPill";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { actionRecord, approvalLimitCad } from "@/lib/mock-data";
import { usePersistentState } from "@/lib/use-persistent-state";

const card = "rounded-xl border border-rule bg-surface";

const defaults = {
  passkeyAboveLimit: true,
  dailyLimit: true,
  autoExpire: true,
  shareRunway: true,
  shareContributions: true,
  shareBalances: false,
  shareRecovery: false,
  alertTaka: true,
  alertRunway: true,
  emailWarnings: true,
  examCalm: true,
  biometric: true,
  newDeviceAlert: true,
  familyActive: true,
  frequency: "Daily digest" as "As it happens" | "Daily digest" | "Only urgent",
  quietFrom: "22:00",
  quietTo: "07:30",
  consentRunway: true,
};
type S = typeof defaults;

const sections: Array<{ id: string; label: string }> = [
  { id: "limits", label: "Limits & approvals" },
  { id: "family", label: "Family sharing" },
  { id: "notifications", label: "Notifications & quiet hours" },
  { id: "privacy", label: "Privacy & consents" },
  { id: "security", label: "Security" },
  { id: "data", label: "Your data" },
];

function Card({ id, icon, title, caption, children }: { id: string; icon: IconName; title: string; caption: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={cn(card, "flex scroll-mt-6 flex-col gap-2 p-5 sm:p-6")}>
      <div className="mb-2 flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-zone-soft text-zone-deep">
          <Icon name={icon} size={18} />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 id={`${id}-h`} className="heading-3 text-ink">{title}</h2>
          <p className="caption text-ink-muted">{caption}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export default function SettingsPage() {
  const toast = useToast();
  const [s, setS] = usePersistentState<S>("selfshield-settings", defaults);
  const [active, setActive] = useState("family");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = <K extends keyof S>(k: K) => (v: S[K]) => setS((p) => ({ ...p, [k]: v }));

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ settings: s, actionRecord }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "selfshield-export.json";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("All data exported as JSON", "info");
  };
  const exportCsv = () => {
    const head = "time,actor,event,tool,requestId,result";
    const rows = actionRecord.map((r) => [r.time, r.actor, r.event, r.tool, r.requestId, r.result].map((v) => `"${v.replace(/"/g, '""')}"`).join(","));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([[head, ...rows].join("\n")], { type: "text/csv" }));
    a.download = "selfshield-action-record.csv";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Action record exported as CSV", "info");
  };

  return (
    <div className="-mt-2 grid gap-6 [&>*]:min-w-0 lg:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)]">
      <nav aria-label="Settings sections" className="lg:sticky lg:top-[calc(var(--preview-bar)_+_1.5rem)] lg:self-start">
        <ul className="no-scrollbar relative flex gap-1 overflow-x-auto lg:flex-col">
          {sections.map((x) => (
            <li key={x.id} className="shrink-0">
              <a
                href={`#${x.id}`}
                onClick={() => setActive(x.id)}
                aria-current={active === x.id ? "true" : undefined}
                className={cn(
                  "flex h-9 items-center whitespace-nowrap rounded-md px-3 body-sm",
                  active === x.id ? "border border-rule bg-surface body-sm-strong text-ink" : "text-ink-soft hover:bg-surface-alt",
                )}
              >
                {x.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex min-w-0 flex-col gap-6">
        <Card id="limits" icon="shield-check" title="Limits & approvals" caption="How much SelfShield may prepare, and when it must ask you again (SR-06).">
          <SettingRow
            label={`Passkey for anything above CAD ${approvalLimitCad.toLocaleString("en-CA")}`}
            description="Face ID, Touch ID or your device PIN, bound to the exact amount and accounts."
            checked={s.passkeyAboveLimit}
            onChange={set("passkeyAboveLimit")}
          />
          <SettingRow label="Daily limit CAD 3,000" description="No more than this scheduled in one day, even with approval." checked={s.dailyLimit} onChange={set("dailyLimit")} />
          <SettingRow label="Expire unapproved actions after 24 h" description="Plans revert automatically if you don’t decide." checked={s.autoExpire} onChange={set("autoExpire")} />
        </Card>

        <Card id="family" icon="family" title="Family sharing" caption="Invited members see only what you choose. They can never approve or move money (FR-FAM-03).">
          <div className="flex flex-wrap items-center gap-3 rounded-lg bg-bg p-4">
            <span className="flex size-10 items-center justify-center rounded-pill bg-fx-home caption-strong text-on-primary" aria-hidden>FR</span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="body-sm-strong text-ink">Farida Rahman · Mother · Dhaka</span>
              <span className="caption text-ink-muted">View-only · invited 2 Sep · last viewed yesterday</span>
            </div>
            {s.familyActive ? (
              <>
                <StatusPill status="Safe" label="Active" />
                <Button
                  size="Small"
                  variant="Danger"
                  onClick={() => {
                    set("familyActive")(false);
                    toast("Farida’s access revoked · recorded", "info");
                  }}
                >
                  Revoke access
                </Button>
              </>
            ) : (
              <>
                <StatusPill status="Info" label="Access revoked" />
                <Button size="Small" variant="Secondary" onClick={() => set("familyActive")(true)}>
                  Re-invite
                </Button>
              </>
            )}
          </div>
          <p className="mt-3 overline text-ink-muted">What Farida can see</p>
          <SettingRow label="Runway and its trend" description="The single number and whether it is going up or down." checked={s.shareRunway} onChange={set("shareRunway")} />
          <SettingRow label="Upcoming contributions needed" description="When a top-up from home would help and by when." checked={s.shareContributions} onChange={set("shareContributions")} />
          <SettingRow label="Balances and transactions" description="Your account balances and spending detail." checked={s.shareBalances} onChange={set("shareBalances")} />
          <SettingRow label="Recovery mode and documents" description="Never shared unless you turn this on, case by case." checked={s.shareRecovery} onChange={set("shareRecovery")} />
          <p className="mt-3 overline text-ink-muted">Alerts to Farida</p>
          <SettingRow label="Taka moves more than 3% in a week" description="A larger contribution may be needed (FR-FAM-02)." checked={s.alertTaka} onChange={set("alertTaka")} />
          <SettingRow label="Runway falls below 3 months" description="Includes the cause and the response you chose." checked={s.alertRunway} onChange={set("alertRunway")} />
        </Card>

        <Card id="notifications" icon="bell" title="Notifications & quiet hours" caption="You control how often we reach you (FR-WEL-05).">
          <div className="flex flex-col gap-3 border-b border-rule py-3.5 sm:flex-row sm:items-center">
            <p id="freq-label" className="flex-1 body-sm-strong text-ink">Frequency</p>
            <div role="radiogroup" aria-labelledby="freq-label" className="inline-flex self-start rounded-md bg-surface-alt p-1">
              {(["As it happens", "Daily digest", "Only urgent"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={s.frequency === f}
                  onClick={() => set("frequency")(f)}
                  className={cn("h-8 rounded-[4px] px-3 caption", s.frequency === f ? "bg-surface caption-strong text-ink shadow-level-1" : "text-ink-muted")}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3 border-b border-rule py-3.5 sm:flex-row sm:items-center">
            <div className="flex flex-1 flex-col gap-0.5">
              <p className="body-sm-strong text-ink">Quiet hours</p>
              <p className="caption text-ink-muted">Only payments due within 24 hours break through.</p>
            </div>
            <div className="flex gap-2">
              <label className="sr-only" htmlFor="quiet-from">Quiet hours start</label>
              <input id="quiet-from" type="time" value={s.quietFrom} onChange={(e) => set("quietFrom")(e.target.value)} className="h-10 rounded-md border border-border-strong bg-surface px-3 mono text-ink" />
              <label className="sr-only" htmlFor="quiet-to">Quiet hours end</label>
              <input id="quiet-to" type="time" value={s.quietTo} onChange={(e) => set("quietTo")(e.target.value)} className="h-10 rounded-md border border-border-strong bg-surface px-3 mono text-ink" />
            </div>
          </div>
          <SettingRow label="Email me warnings too" description="In addition to in-app (FR-RUN-05)." checked={s.emailWarnings} onChange={set("emailWarnings")} />
          <SettingRow label="Exam-week calm mode" description="Hold non-urgent tips during exams from your academic calendar." checked={s.examCalm} onChange={set("examCalm")} />
        </Card>

        <Card id="privacy" icon="shield-check" title="Privacy & consents" caption="Every consent has a purpose, a recipient and a time. Withdraw any of them here (NFR-PRV-02).">
          <SettingRow label="Send payment-plan request" description="Lakeshore Student Accounts · Pending your approval" control={<StatusPill status="Info" label="Pending" />} />
          <SettingRow
            label="Share runway & alerts"
            description={s.consentRunway ? "Farida Rahman (family) · Granted 2 Sep 2026" : "Farida Rahman (family) · Withdrawn today"}
            control={
              s.consentRunway ? (
                <Button
                  size="Small"
                  variant="Secondary"
                  onClick={() => {
                    set("consentRunway")(false);
                    toast("Consent withdrawn · recorded", "info");
                  }}
                >
                  Withdraw
                </Button>
              ) : (
                <StatusPill status="Info" label="Withdrawn" />
              )
            }
          />
          <SettingRow label="Use medical note for appeal" description="Graduate Awards Committee · Not granted" control={<StatusPill status="Info" label="Not granted" />} />
        </Card>

        <Card id="security" icon="lock" title="Security" caption="Simulated accounts only — SelfShield never asks for banking passwords.">
          <SettingRow label="Passkey sign-in" description="This device · added 2 Sep 2026" checked={s.biometric} onChange={set("biometric")} />
          <SettingRow label="Alert me about new devices" description="Email and in-app, within a minute." checked={s.newDeviceAlert} onChange={set("newDeviceAlert")} />
        </Card>

        <Card id="data" icon="download" title="Your data" caption="Download everything, including the full action record, or delete your account (NFR-PRV-03).">
          <div className="flex flex-wrap items-center gap-2 py-2">
            <Button size="Small" variant="Secondary" onClick={exportJson}>Export all data · JSON</Button>
            <Button size="Small" variant="Secondary" onClick={exportCsv}>Action record · CSV</Button>
            <span className="flex-1" />
            <Button size="Small" variant="Danger" onClick={() => setConfirmDelete(true)}>Delete account</Button>
          </div>
          <p className="caption text-ink-muted">Deletion removes personal data within 30 days. Records of actions you approved are kept, as required, and nothing else.</p>
        </Card>
      </div>

      <Dialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete your SelfShield account?"
        description="This is a demo with simulated accounts, so nothing is deleted. In the real product, personal data is removed within 30 days."
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="Secondary" onClick={() => setConfirmDelete(false)}>Keep my account</Button>
          <Button
            variant="Danger"
            onClick={() => {
              setConfirmDelete(false);
              toast("Demo only · no account was deleted", "info");
            }}
          >
            Delete account
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

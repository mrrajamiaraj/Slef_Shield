"use client";

import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";
import ActionCard from "@/components/ui/ActionCard";
import BoardingPass from "@/components/ui/BoardingPass";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import Icon from "@/components/ui/Icon";
import PassportStamp from "@/components/ui/PassportStamp";
import SectionTabs from "@/components/ui/SectionTabs";
import SettingRow from "@/components/ui/SettingRow";
import StatusPill, { type Status } from "@/components/ui/StatusPill";
import TierBadge from "@/components/ui/TierBadge";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { readDrafts, readLetter, saveDrafts, type Draft } from "@/lib/drafts";
import {
  actionRecord as initialRecord, actionRecordTotal, approvalLimitCad, paymentPlanRequest, pendingTransfer, scheduled as allScheduled,
  stamps as initialStamps, type ActionRecordEntry, type ScheduledItem,
} from "@/lib/mock-data";
import { transferPassProps } from "@/lib/transfer-pass";
import { usePersistentState } from "@/lib/use-persistent-state";

const card = "rounded-xl border border-rule bg-surface";
const section = "flex flex-col gap-4 outline-none";

const resultPill: Record<string, { status: Status }> = {
  "Awaiting you": { status: "Info" },
  Allowed: { status: "Safe" },
  "Blocked · SR-04": { status: "Blocked" },
  Executed: { status: "Safe" },
  Succeeded: { status: "Safe" },
  Rejected: { status: "Risk" },
  Expired: { status: "Watch" },
  Recorded: { status: "Safe" },
  Cancelled: { status: "Info" },
  Sent: { status: "Safe" },
};

/** What each record row's checks were, shown when the row is expanded. Rule IDs stay in the record. */
function checksFor(r: ActionRecordEntry): string[] {
  if (r.result.startsWith("Blocked")) return ["Within your visa work limit: failed (SR-04)", "Nothing was scheduled", "You were told why"];
  if (r.result === "Expired") return ["Not approved within 24 hours", "The plan went back to how it was"];
  if (r.result === "Cancelled") return ["Cancelled before it ran", "No money moved"];
  if (r.tool.startsWith("fx.convert")) return ["Approved service (SR-05)", "Within your daily limit (SR-06)", "Locked to these exact amounts (SR-02)"];
  if (r.tool.startsWith("bank.transfer")) return ["Approved account (SR-05)", "Within your daily limit (SR-06)", "Paid once only, even on retry"];
  if (r.tool.startsWith("mail.send")) return ["You approved the exact text (SR-02)", "Consent recorded (SR-07)"];
  return ["Recorded"];
}

const tierOf = (r: ActionRecordEntry) => r.tool.match(/T(\d)/)?.[1] ?? "";
/** Days before 1 Dec 2026 (the app's "today"). */
function daysAgo(time: string) {
  const [d, m] = time.split(" ");
  const month = { Nov: 10, Dec: 11 }[m] ?? 11;
  const ms = Date.UTC(2026, 11, 1) - Date.UTC(2026, month, Number(d));
  return Math.round(ms / 86_400_000);
}

/** Timestamps in the app's simulated "today", 1 Dec 2026, with the real clock time. */
function stamp() {
  const now = new Date();
  const t = now.toLocaleTimeString("en-GB", { hour12: false });
  return { date: "01 Dec 2026", time: `1 Dec ${t}` };
}

function download(name: string, type: string, body: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const rejectReasons = [
  "I’d rather send it later",
  "The rate isn’t good enough",
  "I’ll pay another way",
  "Something else",
] as const;

const laterTransfers = allScheduled.filter((s) => s.id === "REQ-7F3A22" || s.id === "REQ-7F3A23");
const initialScheduled = allScheduled.filter((s) => !laterTransfers.includes(s));

const draftDisplay: Record<Draft["kind"], { tier: 1 | 2; amount: string; from?: string; to?: string }> = {
  reserve: { tier: 2, amount: "CAD 1,120 in March", from: "Emergency reserve", to: "Lakeshore Chequing" },
  flex: { tier: 1, amount: "CAD 260 a month less" },
  timing: { tier: 2, amount: "BDT 120,000 on 20 Jan", from: "Padma Savings", to: "Lakeshore Chequing" },
};

export default function ActionsPage() {
  const toast = useToast();
  const reasonName = useId();
  const [record, setRecord] = useState<ActionRecordEntry[]>(initialRecord);
  const [stamps, setStamps] = useState<Array<(typeof initialStamps)[number] & { key?: string }>>(initialStamps);
  const [newStamp, setNewStamp] = useState<string | null>(null);
  const [scheduled, setScheduled] = useState<ScheduledItem[]>(initialScheduled);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [transfer, setTransfer] = useState<"pending" | "done" | "rejected">("pending");
  // After approve or reject the pass is replaced, so move focus to the result instead of losing it.
  const resultRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (transfer === "pending") return;
    const t = window.setTimeout(() => resultRef.current?.focus({ preventScroll: true }), 50);
    return () => window.clearTimeout(t);
  }, [transfer]);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState<(typeof rejectReasons)[number]>(rejectReasons[0]);
  const [cancelling, setCancelling] = useState<ScheduledItem | null>(null);
  const [letter, setLetter] = useState<"pending" | "sent" | "rejected">("pending");
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(paymentPlanRequest.body.join("\n\n"));
  const [edited, setEdited] = useState(false);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  // Shared with Settings: the approval limit, and whether passkeys / daily limit / pause are on.
  const [settings, setSettings] = usePersistentState("selfshield-settings", {
    approvalLimit: approvalLimitCad,
    passkeyAboveLimit: true,
    dailyLimit: true,
    pauseScheduled: false,
  });
  // record filters
  const [q, setQ] = useState("");
  const [tierF, setTierF] = useState("all");
  const [statusF, setStatusF] = useState("all");
  const [dateF, setDateF] = useState("all");
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    setDrafts(readDrafts());
    const saved = readLetter();
    if (saved) {
      setBody(saved);
      setEdited(true);
    }
    if (window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "start" });
    }
  }, []);

  const pendingCount = (transfer === "pending" ? 1 : 0) + (letter === "pending" ? 1 : 0) + drafts.length;

  const log = (entries: Array<Omit<ActionRecordEntry, "time">>) => {
    const { time } = stamp();
    setRecord((r) => [...entries.map((e) => ({ ...e, time })), ...r]);
  };
  const addStamp = (type: (typeof initialStamps)[number]["type"], ref: string) => {
    const key = `${ref}-${type}-${Date.now()}`;
    setStamps((s) => [{ type, date: stamp().date, ref, key }, ...s]);
    setNewStamp(key);
  };

  // ── transfer 1 of 3 ──
  const approveTransfer = () => {
    const before = { record, stamps, scheduled };
    setTransfer("done");
    addStamp("Recorded", pendingTransfer.requestId);
    setScheduled((s) => [...laterTransfers, ...s.filter((x) => !laterTransfers.some((l) => l.id === x.id))]);
    log([
      { actor: "Sim bank", event: "Converted BDT 180,000 → CAD 2,036, arrives Fri 4 Dec", tool: "fx.convert · T2", requestId: pendingTransfer.requestId, result: "Succeeded" },
      { actor: "You", event: "Approved with passkey: convert BDT 180,000", tool: "fx.convert · T2", requestId: pendingTransfer.requestId, result: "Executed" },
    ]);
    toast("Converted and recorded", "success", {
      duration: 10_000,
      undo: () => {
        setTransfer("pending");
        setStamps(before.stamps);
        setScheduled(before.scheduled);
        setRecord(before.record);
        setNewStamp(null);
        toast("Conversion undone. Nothing moved.", "info");
      },
    });
  };

  const rejectTransfer = () => {
    setRejectOpen(false);
    setTransfer("rejected");
    addStamp("Blocked", pendingTransfer.requestId);
    log([{ actor: "You", event: `Rejected: convert BDT 180,000 (transfer 1 of 3). Reason: ${reason}`, tool: "fx.convert · T2", requestId: pendingTransfer.requestId, result: "Rejected" }]);
    toast("Transfer rejected. Nothing moved.", "info", { undo: () => setTransfer("pending") });
  };

  // ── scheduled ──
  const confirmCancel = () => {
    const s = cancelling;
    if (!s) return;
    setCancelling(null);
    setLeaving(s.id);
    window.setTimeout(() => {
      setScheduled((xs) => xs.filter((x) => x.id !== s.id));
      setLeaving(null);
    }, 200);
    log([{ actor: "You", event: `Cancelled scheduled: ${s.title}`, tool: "scheduler.cancel · T2", requestId: s.id, result: "Cancelled" }]);
    toast(`Cancelled ${s.title.split(" · ")[0].toLowerCase()}`, "info", {
      undo: () => setScheduled((xs) => (xs.some((x) => x.id === s.id) ? xs : [...xs, s])),
    });
  };

  // ── drafts from Scenarios ──
  const settleDraft = (d: Draft, approved: boolean) => {
    const next = drafts.filter((x) => x.id !== d.id);
    setDrafts(next);
    saveDrafts(next);
    const tool = d.kind === "flex" ? "planner.budget · T1" : "bank.transfer · T2";
    log([{ actor: "You", event: `${approved ? "Approved" : "Rejected"}: ${d.title.toLowerCase()}`, tool, requestId: d.id, result: approved ? "Executed" : "Rejected" }]);
    if (approved) addStamp("Approved", d.id);
    toast(approved ? `${d.title}: approved and recorded` : `${d.title}: rejected`, approved ? "success" : "info", {
      undo: () => {
        const back = [d, ...next];
        setDrafts(back);
        saveDrafts(back);
      },
    });
  };

  const exportRecord = (kind: "csv" | "json") => {
    if (kind === "json") {
      download("selfshield-action-record.json", "application/json", JSON.stringify(record, null, 2));
    } else {
      const head = ["time", "actor", "event", "tool", "requestId", "result"];
      const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
      const rows = record.map((r) => head.map((h) => esc(String(r[h as keyof typeof r]))).join(","));
      download("selfshield-action-record.csv", "text/csv", [head.join(","), ...rows].join("\n"));
    }
    toast(`Action record exported as ${kind.toUpperCase()}`, "info");
  };

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return record.filter((r) => {
      if (tierF !== "all" && tierOf(r) !== tierF) return false;
      if (statusF !== "all" && !(statusF === "Blocked" ? r.result.startsWith("Blocked") : r.result === statusF)) return false;
      if (dateF !== "all" && daysAgo(r.time) > Number(dateF)) return false;
      if (term && !`${r.actor} ${r.event} ${r.tool} ${r.requestId} ${r.result}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [record, q, tierF, statusF, dateF]);

  const tabs = [
    { id: "pending", label: "Pending", count: pendingCount },
    { id: "scheduled", label: "Scheduled", count: scheduled.length },
    { id: "record", label: "Action record" },
    { id: "limits", label: "Limits" },
  ];

  const select = "h-10 rounded-md border border-border-strong bg-surface px-2.5 body-sm text-ink";

  return (
    <>
      <SectionTabs items={tabs} label="Action centre sections" className="-mt-4" />

      {/* ── Pending ── */}
      <section id="pending" data-section tabIndex={-1} aria-labelledby="pending-h" className={section}>
        <h2 id="pending-h" className="overline text-zone-deep">
          {pendingCount ? `Now boarding: ${pendingCount} waiting for you` : "Nothing is waiting for you"}
        </h2>
        {transfer === "pending" ? (
          <BoardingPass
            {...transferPassProps}
            limitCad={settings.passkeyAboveLimit ? settings.approvalLimit : Number.POSITIVE_INFINITY}
            onApprove={approveTransfer}
            onReject={() => setRejectOpen(true)}
          />
        ) : (
          <div ref={resultRef} tabIndex={-1} className={cn(card, "dialog-anim flex flex-wrap items-center gap-4 p-5 outline-none focus-visible:outline-2 focus-visible:outline-primary")} role="status">
            <span className={cn("flex size-10 items-center justify-center rounded-pill", transfer === "done" ? "bg-secure-tint text-secure" : "bg-critical-tint text-critical")}>
              <Icon name={transfer === "done" ? "check" : "x"} size={20} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="body-sm-strong text-ink">
                {transfer === "done" ? `Converted and recorded · ${pendingTransfer.requestId}` : "Transfer 1 of 3 rejected. Nothing moved."}
              </p>
              <p className="caption text-ink-muted">
                {transfer === "done"
                  ? `BDT 180,000 became CAD 2,036. It arrives Fri 4 Dec. Runway ${pendingTransfer.runwayBefore} → ${pendingTransfer.runwayAfter} months.`
                  : `Reason: ${reason}. SelfShield will suggest another way to cover 15 Jan.`}
              </p>
            </div>
            <StatusPill status={transfer === "done" ? "Safe" : "Risk"} label={transfer === "done" ? "Recorded" : "Rejected"} />
          </div>
        )}

        {drafts.map((d) => {
          const show = draftDisplay[d.kind];
          return (
            <ActionCard
              key={d.id}
              className="dialog-anim"
              tier={show.tier}
              expiry="24 h"
              title={d.title}
              subtitle={`From Scenarios · ${show.amount}`}
              from={show.from ? { code: show.from === "Padma Savings" ? "BDT" : "RSV", name: show.from, meta: show.from === "Padma Savings" ? "Home" : "Reserve", tone: "home" } : undefined}
              to={show.to ? { code: "CAD", name: show.to, meta: "Host · day-to-day", tone: "host" } : undefined}
              details={[
                { label: "What changes", value: d.detail },
                { label: "Request", value: d.id },
              ]}
              runway={{ before: Math.round((d.runwayAfter - d.gain) * 10) / 10, after: d.runwayAfter, delta: d.gain }}
              checks={show.tier === 2 ? ["Approved service", "Within your daily limit", "Locked to these exact amounts"] : undefined}
              footer={
                <>
                  <Button size="Small" variant="Secondary" onClick={() => settleDraft(d, false)}>
                    Reject
                  </Button>
                  <span className="flex-1" />
                  <Button size="Small" onClick={() => settleDraft(d, true)}>
                    Approve
                  </Button>
                </>
              }
            />
          );
        })}

        <section id="letter" aria-labelledby="letter-h" className={cn(card, "flex scroll-mt-28 flex-col gap-4 p-5 sm:p-6")}>
          <div className="flex flex-wrap items-center gap-2">
            <TierBadge tier={paymentPlanRequest.tier} />
            <span className="flex-1" />
            <span className="flex items-center gap-1.5 caption text-ink-muted">
              <Icon name="clock" size={14} />
              Expires in {paymentPlanRequest.expiresIn}
            </span>
          </div>
          <h3 id="letter-h" className="heading-3 text-ink">{paymentPlanRequest.title}</h3>
          <div className="flex flex-col gap-3 rounded-lg border border-rule p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Icon name="document" size={16} className="text-ink-muted" />
              <span className="mono flex-1 text-ink-soft">To: {paymentPlanRequest.to}</span>
              {edited && <StatusPill status="Info" label="Edited by you" />}
            </div>
            {editing ? (
              <>
                <label htmlFor="letter-body" className="sr-only">Letter text</label>
                <textarea
                  id="letter-body"
                  value={body}
                  onChange={(e) => {
                    setBody(e.target.value);
                    setEdited(true);
                  }}
                  rows={8}
                  className="w-full rounded-md border border-border-strong bg-surface p-3 body-sm text-ink"
                />
              </>
            ) : (
              body.split(/\n\s*\n/).map((p, i) => (
                <p key={i} className="body-sm text-ink">{p}</p>
              ))
            )}
          </div>
          <p className="flex items-start gap-2 rounded-md border border-rule p-3 caption text-ink-soft">
            <Icon name="shield-check" size={16} className="mt-px shrink-0 text-primary" />
            {paymentPlanRequest.consent}
          </p>
          {letter === "pending" ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="Small"
                variant="Secondary"
                onClick={() => {
                  setLetter("rejected");
                  log([{ actor: "You", event: "Rejected: payment-plan request", tool: "mail.send · T2", requestId: paymentPlanRequest.requestId, result: "Rejected" }]);
                  toast("Rejected. Nothing was sent.", "info", { undo: () => setLetter("pending") });
                }}
              >
                Reject
              </Button>
              <span className="flex-1" />
              <Button size="Small" variant="Secondary" onClick={() => setEditing((v) => !v)}>
                {editing ? "Done editing" : "Edit draft"}
              </Button>
              <Button
                size="Small"
                onClick={() => {
                  setLetter("sent");
                  setEditing(false);
                  addStamp("Approved", paymentPlanRequest.requestId);
                  log([{ actor: "You", event: "Approved sending: payment-plan request to fee office", tool: "mail.send · T2", requestId: paymentPlanRequest.requestId, result: "Sent" }]);
                  toast("Request sent and recorded");
                }}
              >
                Approve sending
              </Button>
            </div>
          ) : (
            <StatusPill status={letter === "sent" ? "Safe" : "Risk"} label={letter === "sent" ? "Sent and recorded" : "Rejected and recorded"} className="self-start" />
          )}
        </section>
      </section>

      {/* ── Scheduled ── */}
      <section id="scheduled" data-section tabIndex={-1} aria-labelledby="sched-h" className={cn(card, section, "gap-2 p-5 sm:p-6")}>
        <h2 id="sched-h" className="title text-ink">Scheduled</h2>
        <p className="caption text-ink-muted">Approved actions waiting for their date. You can cancel any of them up to the minute they run.</p>
        <ul className="flex flex-col">
          {scheduled.length === 0 && <li className="py-4 body-sm text-ink-muted">Nothing scheduled.</li>}
          {scheduled.map((s) => (
            <li
              key={s.id}
              className={cn(
                "flex flex-wrap items-center gap-3 border-b border-rule py-3 last:border-b-0",
                laterTransfers.some((l) => l.id === s.id) && transfer === "done" && "dialog-anim",
                leaving === s.id && "fade-out",
              )}
            >
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="body-sm-strong text-ink">{s.title}</span>
                <span className="caption text-ink-muted">
                  {s.when} · {s.amount} · <span className="mono">{s.id}</span>
                </span>
              </span>
              <Button size="Small" variant="Danger" onClick={() => setCancelling(s)}>
                Cancel
              </Button>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Action record ── */}
      <section id="record" data-section tabIndex={-1} aria-labelledby="record-h" className={cn(card, section, "p-5 sm:p-6")}>
        <div className="flex flex-wrap items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2 id="record-h" className="title text-ink">Action record</h2>
            <p className="caption text-ink-muted">Every proposal, check, approval and rejection, kept for as long as you have an account.</p>
          </div>
          <Button size="Small" variant="Secondary" icon="download" onClick={() => exportRecord("csv")}>
            Export CSV
          </Button>
          <Button size="Small" variant="Secondary" icon="download" onClick={() => exportRecord("json")}>
            Export JSON
          </Button>
        </div>

        <div className="flex flex-col gap-3 rounded-lg border border-rule bg-surface-alt p-4 sm:p-5">
          <div className="flex flex-wrap justify-between gap-2">
            <p className="overline text-brass-text">Your passport, page 12</p>
            <p className="caption text-ink-muted">Every action leaves a stamp. Nothing is ever removed.</p>
          </div>
          <ul className="relative -mx-2 flex gap-0 overflow-x-auto pb-1" aria-label="Recent stamps">
            {stamps.slice(0, 6).map((s, i) => {
              const key = s.key ?? `${s.ref}-${s.type}-${i}`;
              return (
                <li key={key} className={cn("-mr-6 last:mr-0", key === newStamp && "stamp-drop")}>
                  <PassportStamp type={s.type} date={s.date} reference={s.ref} className="scale-90" />
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-wrap items-end gap-3" role="search" aria-label="Filter the action record">
          <label className="flex min-w-[200px] flex-1 flex-col gap-1">
            <span className="caption-strong text-ink">Search</span>
            <span className="flex h-10 items-center gap-2 rounded-md border border-border-strong bg-surface px-2.5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
              <Icon name="search" size={16} className="text-ink-muted" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Event, request ID, actor"
                className="min-w-0 flex-1 bg-transparent body-sm text-ink outline-none placeholder:text-ink-subtle"
              />
            </span>
          </label>
          <label className="flex flex-col gap-1">
            <span className="caption-strong text-ink">Tier</span>
            <select value={tierF} onChange={(e) => setTierF(e.target.value)} className={select}>
              <option value="all">All tiers</option>
              <option value="0">Observe</option>
              <option value="1">Advise</option>
              <option value="2">Act with approval</option>
              <option value="3">Prohibited</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="caption-strong text-ink">Result</span>
            <select value={statusF} onChange={(e) => setStatusF(e.target.value)} className={select}>
              <option value="all">All results</option>
              {["Awaiting you", "Allowed", "Executed", "Succeeded", "Sent", "Rejected", "Cancelled", "Expired", "Blocked"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="caption-strong text-ink">Date</span>
            <select value={dateF} onChange={(e) => setDateF(e.target.value)} className={select}>
              <option value="all">Any time</option>
              <option value="0">Today</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
            </select>
          </label>
        </div>

        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <caption className="sr-only">Action record, newest first. Expand a row to see its checks.</caption>
            <thead>
              <tr className="bg-bg">
                <th scope="col" className="w-10 px-2 py-2.5"><span className="sr-only">Details</span></th>
                {["Time", "Actor", "Event", "Tool and tier", "Request ID", "Result"].map((h) => (
                  <th key={h} scope="col" className="px-3 py-2.5 overline text-ink-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center body-sm text-ink-muted">Nothing matches these filters.</td>
                </tr>
              )}
              {filtered.map((r, i) => {
                const key = `${r.requestId}-${r.time}-${r.result}-${i}`;
                const isOpen = open === key;
                const detailId = `rec-${i}`;
                return (
                  <Fragment key={key}>
                    <tr className={cn("border-b border-rule", r.result.startsWith("Blocked") && "bg-prohibited-tint", isOpen && "border-b-0")}>
                      <td className="px-2 py-2">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={detailId}
                          aria-label={`${isOpen ? "Hide" : "Show"} checks for ${r.requestId}`}
                          onClick={() => setOpen(isOpen ? null : key)}
                          className="flex size-8 items-center justify-center rounded-md text-ink-muted hover:bg-surface-alt"
                        >
                          <Icon name={isOpen ? "chevron-up" : "chevron-down"} size={16} />
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 mono text-ink-soft">{r.time}</td>
                      <td className="px-3 py-3 caption-strong text-ink">{r.actor}</td>
                      <td className="max-w-[240px] px-3 py-3 caption text-ink-soft">{r.event}</td>
                      <td className="whitespace-nowrap px-3 py-3 mono text-ink-soft">{r.tool}</td>
                      <td className="px-3 py-3 mono text-ink-soft">{r.requestId}</td>
                      <td className="px-3 py-3">
                        <StatusPill status={resultPill[r.result]?.status ?? "Info"} label={r.result} />
                      </td>
                    </tr>
                    {isOpen && (
                      <tr id={detailId} className={cn("border-b border-rule", r.result.startsWith("Blocked") ? "bg-prohibited-tint" : "bg-bg")}>
                        <td />
                        <td colSpan={6} className="px-3 pb-4 pt-1">
                          <p className="caption-strong text-ink">Checks</p>
                          <ul className="mt-1 flex flex-col gap-1">
                            {checksFor(r).map((c) => (
                              <li key={c} className="flex items-center gap-2 caption text-ink-soft">
                                <Icon name={c.includes("failed") ? "x" : "check"} size={14} className={c.includes("failed") ? "text-critical" : "text-secure"} />
                                {c}
                              </li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="flex items-center gap-2 caption text-ink-muted" aria-live="polite">
          <Icon name="lock" size={14} />
          Showing {filtered.length} of {actionRecordTotal + record.length - initialRecord.length} entries. They’re all in your data export, and blocked attempts are always recorded.
        </p>
      </section>

      {/* ── Limits ── */}
      <section id="limits" data-section tabIndex={-1} aria-labelledby="limits-h" className={cn(card, section, "gap-0 p-5 sm:p-6")}>
        <h2 id="limits-h" className="title text-ink">Limits</h2>
        <SettingRow
          label={`Ask for a passkey above CAD ${settings.approvalLimit.toLocaleString("en-CA")}`}
          description="Anything over this amount needs Face ID, Touch ID or your device PIN. Change the amount in Settings."
          checked={settings.passkeyAboveLimit}
          onChange={(v) => setSettings((l) => ({ ...l, passkeyAboveLimit: v }))}
        />
        <SettingRow
          label="Daily limit CAD 3,000"
          description="SelfShield won’t schedule more than this in one day, even with your approval."
          checked={settings.dailyLimit}
          onChange={(v) => setSettings((l) => ({ ...l, dailyLimit: v }))}
        />
        <SettingRow
          label="Pause all scheduled actions"
          description="Nothing runs until you turn this off. Pending approvals stay pending."
          checked={settings.pauseScheduled}
          onChange={(v) => {
            setSettings((l) => ({ ...l, pauseScheduled: v }));
            toast(v ? "Scheduled actions paused" : "Scheduled actions will run again", "info");
          }}
        />
      </section>

      {/* ── dialogs ── */}
      <Dialog open={rejectOpen} onClose={() => setRejectOpen(false)} title="Reject this transfer?" description="Nothing moves. Tell us why and SelfShield will suggest something else.">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 caption-strong text-ink">Reason</legend>
          {rejectReasons.map((r) => (
            <label key={r} className={cn("flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5", reason === r ? "border-zone-accent bg-zone-soft" : "border-rule hover:bg-bg")}>
              <input type="radio" name={reasonName} checked={reason === r} onChange={() => setReason(r)} className="size-4 accent-[color:var(--zone-accent)]" />
              <span className="body-sm text-ink">{r}</span>
            </label>
          ))}
        </fieldset>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="Secondary" onClick={() => setRejectOpen(false)}>
            Keep it
          </Button>
          <Button variant="Danger" onClick={rejectTransfer}>
            Reject transfer
          </Button>
        </div>
      </Dialog>

      <Dialog
        open={cancelling !== null}
        onClose={() => setCancelling(null)}
        title="Cancel this scheduled action?"
        description={cancelling ? `${cancelling.title}, ${cancelling.when}. It won’t run, and nothing moves.` : undefined}
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="Secondary" onClick={() => setCancelling(null)}>
            Keep it
          </Button>
          <Button variant="Danger" onClick={confirmCancel}>
            Cancel it
          </Button>
        </div>
      </Dialog>
    </>
  );
}

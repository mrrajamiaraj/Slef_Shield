"use client";

import { useState } from "react";
import BoardingPass from "@/components/ui/BoardingPass";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import PassportStamp from "@/components/ui/PassportStamp";
import SettingRow from "@/components/ui/SettingRow";
import StatusPill, { type Status } from "@/components/ui/StatusPill";
import TierBadge from "@/components/ui/TierBadge";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import {
  actionRecord as initialRecord, actionRecordTotal, approvalLimitCad, paymentPlanRequest, pendingTransfer, scheduled as initialScheduled,
  stamps as initialStamps, type ActionRecordEntry,
} from "@/lib/mock-data";
import { transferPassProps } from "@/lib/transfer-pass";

const card = "rounded-xl border border-rule bg-surface";

const resultPill: Record<string, { status: Status; label?: string }> = {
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

function stamp(now = new Date()) {
  const d = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const t = now.toLocaleTimeString("en-GB", { hour12: false });
  return { date: d, time: `${now.getDate()} ${now.toLocaleDateString("en-GB", { month: "short" })} ${t}` };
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

type Tab = "pending" | "scheduled" | "record" | "limits";

export default function ActionsPage() {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("pending");
  const [record, setRecord] = useState<ActionRecordEntry[]>(initialRecord);
  const [stamps, setStamps] = useState(initialStamps);
  const [scheduled, setScheduled] = useState(initialScheduled);
  const [transfer, setTransfer] = useState<"pending" | "executing" | "done" | "rejected">("pending");
  const [letter, setLetter] = useState<"pending" | "sent" | "rejected">("pending");
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(paymentPlanRequest.body.join("\n\n"));
  const [limits, setLimits] = useState({ passkey: true, daily: true, pause: false });

  const pendingCount = (transfer === "pending" || transfer === "executing" ? 1 : 0) + (letter === "pending" ? 1 : 0);

  const log = (entries: Array<Omit<ActionRecordEntry, "time">>) => {
    const { time } = stamp();
    setRecord((r) => [...entries.map((e) => ({ ...e, time })), ...r]);
  };

  const approveTransfer = () => {
    setTransfer("executing");
    window.setTimeout(() => {
      setTransfer("done");
      const { date } = stamp();
      setStamps((s) => [{ type: "Recorded", date, ref: pendingTransfer.requestId }, ...s]);
      log([
        { actor: "Sim bank", event: "Converted BDT 180,000 → CAD 2,036 · arrives Fri 4 Dec", tool: "fx.convert · T2", requestId: pendingTransfer.requestId, result: "Succeeded" },
        { actor: "You", event: "Approved with passkey: convert BDT 180,000", tool: "fx.convert · T2", requestId: pendingTransfer.requestId, result: "Executed" },
      ]);
      toast(`Converted and recorded · ${pendingTransfer.requestId}`);
    }, 1600);
  };

  const rejectTransfer = () => {
    setTransfer("rejected");
    const { date } = stamp();
    setStamps((s) => [{ type: "Blocked", date, ref: pendingTransfer.requestId }, ...s]);
    log([{ actor: "You", event: "Rejected: convert BDT 180,000 (transfer 1 of 3)", tool: "fx.convert · T2", requestId: pendingTransfer.requestId, result: "Rejected" }]);
    toast(`Rejected and recorded · ${pendingTransfer.requestId}`, "info");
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

  const tabs: Array<{ id: Tab; label: string; count?: number }> = [
    { id: "pending", label: "Pending approval", count: pendingCount },
    { id: "scheduled", label: "Scheduled", count: scheduled.length },
    { id: "record", label: "Action record" },
    { id: "limits", label: "Limits" },
  ];

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    setTab(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  const scheduledList = (
    <ul className="flex flex-col">
      {scheduled.length === 0 && <li className="py-4 body-sm text-ink-muted">Nothing scheduled.</li>}
      {scheduled.map((s) => (
        <li key={s.id} className="flex flex-wrap items-center gap-3 border-b border-rule py-3 last:border-b-0">
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="body-sm-strong text-ink">{s.title}</span>
            <span className="caption text-ink-muted">
              {s.when} · {s.amount} · <span className="mono">{s.id}</span>
            </span>
          </span>
          <Button
            size="Small"
            variant="Danger"
            onClick={() => {
              setScheduled((xs) => xs.filter((x) => x.id !== s.id));
              log([{ actor: "You", event: `Cancelled scheduled: ${s.title}`, tool: "scheduler.cancel · T2", requestId: s.id, result: "Cancelled" }]);
              toast(`Cancelled and recorded · ${s.id}`, "info");
            }}
          >
            Cancel
          </Button>
        </li>
      ))}
    </ul>
  );

  const recordSection = (
    <section aria-labelledby="record-h" className={cn(card, "flex flex-col gap-4 p-5 sm:p-6")}>
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 id="record-h" className="title text-ink">Action record</h2>
          <p className="caption text-ink-muted">Every proposal, safety check, approval, rejection, execution and failure · kept for the life of your account (FR-ACT-04)</p>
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
          <p className="board-label text-brass-text">Your passport · page 12</p>
          <p className="caption text-ink-muted">Every action leaves a stamp. Nothing is ever removed.</p>
        </div>
        <ul className="relative -mx-2 flex gap-0 overflow-x-auto pb-1" aria-label="Recent stamps">
          {stamps.slice(0, 6).map((s, i) => (
            <li key={`${s.ref}-${s.type}-${i}`} className="-mr-6 last:mr-0">
              <PassportStamp type={s.type} date={s.date} reference={s.ref} className="scale-90" />
            </li>
          ))}
        </ul>
      </div>
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[860px] text-left">
          <caption className="sr-only">Action record, newest first</caption>
          <thead>
            <tr className="bg-bg">
              {["Time", "Actor", "Event", "Tool · tier", "Request ID", "Result"].map((h) => (
                <th key={h} scope="col" className="px-3 py-2.5 overline text-ink-muted">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {record.map((r, i) => {
              const pill = resultPill[r.result] ?? { status: "Info" as Status };
              return (
                <tr key={`${r.requestId}-${r.time}-${i}`} className={cn("border-b border-rule", r.result.startsWith("Blocked") && "bg-prohibited-tint")}>
                  <td className="whitespace-nowrap px-3 py-3 mono text-ink-soft">{r.time}</td>
                  <td className="px-3 py-3 caption-strong text-ink">{r.actor}</td>
                  <td className="max-w-[240px] px-3 py-3 caption text-ink-soft">{r.event}</td>
                  <td className="whitespace-nowrap px-3 py-3 mono text-ink-soft">{r.tool}</td>
                  <td className="px-3 py-3 mono text-ink-soft">{r.requestId}</td>
                  <td className="px-3 py-3">
                    <StatusPill status={pill.status} label={r.result} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="flex items-center gap-2 caption text-ink-muted">
        <Icon name="lock" size={14} />
        Showing {record.length} of {actionRecordTotal + record.length - initialRecord.length} entries · included in your data export · blocked attempts are always recorded (SR-08)
      </p>
    </section>
  );

  return (
    <>
      <div role="tablist" aria-label="Action centre" className="no-scrollbar relative -mt-2 flex gap-6 overflow-x-auto border-b border-rule">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onTabKey(e, i)}
            className={cn(
              "-mb-px flex shrink-0 items-center gap-2 border-b-2 pb-3 body-sm",
              tab === t.id ? "border-zone-accent body-sm-strong text-ink" : "border-transparent text-ink-muted hover:text-ink",
            )}
          >
            {t.label}
            {t.count !== undefined && <span className="rounded-pill bg-caution-tint px-[7px] mono text-caution">{t.count}</span>}
          </button>
        ))}
      </div>

      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="flex flex-col gap-6">
        {tab === "pending" && (
          <>
            <p className="board-label text-zone-deep">
              Now boarding · {pendingCount ? `1 of ${pendingCount}` : "0"} awaiting you
            </p>
            {transfer === "pending" || transfer === "executing" ? (
              <BoardingPass
                {...transferPassProps}
                busy={transfer === "executing"}
                onApprove={approveTransfer}
                onReject={rejectTransfer}
              />
            ) : (
              <div className={cn(card, "flex flex-wrap items-center gap-4 p-5")} role="status">
                <span className={cn("flex size-10 items-center justify-center rounded-pill", transfer === "done" ? "bg-secure-tint text-secure" : "bg-critical-tint text-critical")}>
                  <Icon name={transfer === "done" ? "check" : "x"} size={20} />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="body-sm-strong text-ink">
                    {transfer === "done" ? "Converted BDT 180,000 → CAD 2,036 · arrives Fri 4 Dec" : "Transfer 1 of 3 rejected · nothing moved"}
                  </p>
                  <p className="caption text-ink-muted">
                    {transfer === "done" ? `Runway ${pendingTransfer.runwayBefore} → ${pendingTransfer.runwayAfter} mo` : "SelfShield will suggest another way to cover 15 Jan."} · <span className="mono">{pendingTransfer.requestId}</span>
                  </p>
                </div>
                <StatusPill status={transfer === "done" ? "Safe" : "Risk"} label={transfer === "done" ? "Recorded" : "Rejected"} />
              </div>
            )}

            <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <section aria-labelledby="letter-h" className={cn(card, "flex flex-col gap-4 p-5 sm:p-6")}>
                <div className="flex flex-wrap items-center gap-2">
                  <TierBadge tier={paymentPlanRequest.tier} />
                  <span className="flex-1" />
                  <span className="flex items-center gap-1.5 caption text-ink-muted">
                    <Icon name="clock" size={14} />
                    Expires in {paymentPlanRequest.expiresIn}
                  </span>
                </div>
                <h2 id="letter-h" className="heading-3 text-ink">{paymentPlanRequest.title}</h2>
                <div className="flex flex-col gap-3 rounded-lg border border-rule p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Icon name="document" size={16} className="text-ink-muted" />
                    <span className="mono flex-1 text-ink-soft">To: {paymentPlanRequest.to}</span>
                    <StatusPill status="Info" label="Edited by you" />
                  </div>
                  {editing ? (
                    <>
                      <label htmlFor="letter-body" className="sr-only">Letter text</label>
                      <textarea
                        id="letter-body"
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        rows={8}
                        className="w-full rounded-md border border-border-strong bg-surface p-3 body-sm text-ink"
                      />
                    </>
                  ) : (
                    body.split("\n\n").map((p) => (
                      <p key={p.slice(0, 24)} className="body-sm text-ink">{p}</p>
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
                        toast("Rejected and recorded · nothing sent", "info");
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
                        const { date } = stamp();
                        setStamps((s) => [{ type: "Approved", date, ref: paymentPlanRequest.requestId }, ...s]);
                        log([{ actor: "You", event: "Approved sending: payment-plan request to fee office", tool: "mail.send · T2", requestId: paymentPlanRequest.requestId, result: "Sent" }]);
                        toast(`Request sent and recorded · ${paymentPlanRequest.requestId}`);
                      }}
                    >
                      Approve sending
                    </Button>
                  </div>
                ) : (
                  <StatusPill status={letter === "sent" ? "Safe" : "Risk"} label={letter === "sent" ? "Sent · recorded" : "Rejected · recorded"} className="self-start" />
                )}
              </section>

              <section aria-labelledby="sched-h" className={cn(card, "flex flex-col gap-2 self-start p-5 sm:p-6")}>
                <div className="flex items-center gap-2">
                  <h2 id="sched-h" className="title flex-1 text-ink">Scheduled</h2>
                  <button type="button" onClick={() => setTab("scheduled")} className="caption-strong text-primary hover:underline">
                    Manage
                  </button>
                </div>
                {scheduledList}
              </section>
            </div>
            {recordSection}
          </>
        )}

        {tab === "scheduled" && (
          <section className={cn(card, "flex flex-col gap-2 p-5 sm:p-6")} aria-label="Scheduled actions">
            <p className="caption text-ink-muted">Approved actions waiting for their date. Cancel any of them up to the minute they run.</p>
            {scheduledList}
          </section>
        )}

        {tab === "record" && recordSection}

        {tab === "limits" && (
          <section className={cn(card, "flex flex-col p-5 sm:p-6")} aria-label="Limits">
            <SettingRow
              label={`Ask for a passkey above CAD ${approvalLimitCad.toLocaleString("en-CA")}`}
              description="Any single action above this amount needs Face ID, Touch ID or your device PIN (SR-06)."
              checked={limits.passkey}
              onChange={(v) => setLimits((l) => ({ ...l, passkey: v }))}
            />
            <SettingRow
              label="Daily limit CAD 3,000"
              description="SelfShield will not schedule more than this in one day, even with approval."
              checked={limits.daily}
              onChange={(v) => setLimits((l) => ({ ...l, daily: v }))}
            />
            <SettingRow
              label="Pause all scheduled actions"
              description="Nothing runs until you turn this off. Pending approvals stay pending."
              checked={limits.pause}
              onChange={(v) => setLimits((l) => ({ ...l, pause: v }))}
            />
          </section>
        )}
      </div>
    </>
  );
}

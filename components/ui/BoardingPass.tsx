"use client";

import { Plane } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import Button from "./Button";
import Icon from "./Icon";
import PasskeyDialog from "./PasskeyDialog";
import Sheet from "./Sheet";
import TierBadge, { type Tier } from "./TierBadge";

/** `shortAccount` / `shortPlace` are used on narrow (mobile) passes, as in the Figma mobile frame. */
export type PassEnd = { code: string; account: string; place: string; tone: "home" | "host"; shortAccount?: string; shortPlace?: string };
export type PassField = { label: string; value: string; tone?: "secure" };

// Barcode bar positions/widths from Figma (purely decorative).
const BARS: Array<[number, number]> = [
  [0, 2], [4, 1], [7, 3], [12, 1], [15, 1], [18, 2], [22, 4], [28, 1], [31, 2], [35, 1], [38, 1], [41, 3], [46, 2],
  [50, 1], [53, 1], [56, 2], [60, 3], [65, 1], [68, 2], [72, 2], [76, 1], [79, 1], [82, 3], [87, 1], [90, 2], [94, 1],
  [97, 4], [103, 1], [106, 1], [109, 2], [113, 1], [116, 3], [121, 2], [125, 1], [128, 2], [132, 1], [135, 1], [138, 2],
  [142, 3], [147, 1],
];

/**
 * A money action shown as a boarding pass: route, amount, rate, fee, arrival, runway effect,
 * tier and expiry on the ticket; Approve and Reject on the stub. Approve opens a passkey
 * re-auth dialog when the amount is above the approval limit.
 */
export default function BoardingPass({
  from,
  to,
  fields,
  reason,
  checks,
  tier = 2,
  expiry,
  passenger,
  requestId,
  amountCad,
  limitCad,
  amountLabel,
  onApprove,
  onReject,
  busy = false,
  className,
}: {
  from: PassEnd;
  to: PassEnd;
  fields: PassField[];
  reason: string;
  checks: string[];
  tier?: Tier;
  expiry: string;
  passenger: string;
  requestId: string;
  amountCad: number;
  limitCad: number;
  amountLabel: string;
  onApprove: () => void;
  onReject: () => void;
  busy?: boolean;
  className?: string;
}) {
  const [passkeyOpen, setPasskeyOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const needsPasskey = amountCad > limitCad;

  // On phones, Approve first shows the pass as a bottom sheet to review, then the passkey prompt.
  const approve = () => {
    if (window.matchMedia("(max-width: 767px)").matches) setReviewOpen(true);
    else if (needsPasskey) setPasskeyOpen(true);
    else onApprove();
  };
  const limitLabel = `CAD ${limitCad.toLocaleString("en-CA")}`;

  const End = ({ end, align }: { end: PassEnd; align: "start" | "end" }) => (
    <div className={cn("flex min-w-0 flex-col gap-0.5 sm:shrink-0", align === "end" ? "items-end text-right" : "items-start")}>
      <span
        className={cn(
          "font-board text-[44px] font-bold uppercase leading-[48px] sm:text-[56px] sm:leading-[56px]",
          end.tone === "home" ? "text-fx-home" : "text-fx-host",
        )}
      >
        {end.code}
      </span>
      <span className="body-sm-strong text-ink">
        <span className={cn(end.shortAccount && "max-sm:hidden")}>{end.account}</span>
        {end.shortAccount && <span className="sm:hidden">{end.shortAccount}</span>}
      </span>
      <span className="caption text-ink-muted">
        <span className={cn(end.shortPlace && "max-sm:hidden")}>{end.place}</span>
        {end.shortPlace && <span className="sm:hidden">{end.shortPlace}</span>}
      </span>
    </div>
  );

  return (
    <article
      aria-label={`Transfer pass ${requestId}`}
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-rule bg-surface shadow-level-2 md:flex-row",
        className,
      )}
    >
      {/* Ticket */}
      <div className="flex min-w-0 flex-1 flex-col gap-[18px] px-5 py-6 sm:px-7">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="flex items-center gap-1.5 text-primary">
            <Icon name="shield-check" size={16} />
            <span className="board-label">SelfShield · Transfer pass</span>
          </span>
          <span className="flex-1" />
          <TierBadge tier={tier} />
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <End end={from} align="start" />
          <div className="flex min-w-0 flex-1 items-center gap-2 text-primary" aria-hidden>
            <span className="h-0 flex-1 border-t-[1.5px] border-dashed border-primary-line" />
            <Plane size={22} strokeWidth={1.75} fill="currentColor" className="rotate-45" />
            <span className="h-0 flex-1 border-t-[1.5px] border-dashed border-primary-line" />
          </div>
          <End end={to} align="end" />
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5 border-t border-rule pt-4 sm:flex sm:flex-wrap sm:gap-x-0">
          {fields.map((f) => (
            <div key={f.label} className="flex flex-col gap-0.5 sm:w-[134px]">
              <dt className="board-label text-ink-muted">{f.label}</dt>
              <dd className={cn("figure-m", f.tone === "secure" ? "text-secure" : "text-ink")}>{f.value}</dd>
            </div>
          ))}
        </dl>

        <p className="body-sm text-ink-soft">Why: {reason}</p>

        <div className="flex flex-col gap-1.5">
          <p id={`${requestId}-checks`} className="overline text-ink-muted">Safety checks passed</p>
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5" aria-labelledby={`${requestId}-checks`}>
            {checks.map((c) => (
              <li key={c} className="flex items-center gap-1.5">
                <Icon name="check" size={14} className="text-secure" />
                <span className="caption text-ink-soft">{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Perforation */}
      <div aria-hidden className="relative h-6 shrink-0 md:h-auto md:w-6">
        <span className="absolute inset-x-[14px] top-1/2 border-t-2 border-dotted border-border-strong md:inset-x-auto md:inset-y-[14px] md:left-1/2 md:top-auto md:border-l-2 md:border-t-0" />
        <span className="absolute -left-3 top-0 size-6 rounded-pill border border-rule bg-bg md:-top-3 md:left-0" />
        <span className="absolute -right-3 top-0 size-6 rounded-pill border border-rule bg-bg md:-bottom-3 md:left-0 md:right-auto md:top-auto" />
      </div>

      {/* Stub */}
      <div className="flex shrink-0 flex-col gap-3 bg-surface-alt px-5 pb-5 pt-6 md:w-[232px]">
        <p className="flex items-center gap-1.5 caption-strong text-caution">
          <Icon name="clock" size={14} />
          Expires in {expiry}
        </p>
        <div className="flex flex-col gap-0.5">
          <span className="board-label text-ink-muted">Passenger</span>
          <span className="body-sm-strong text-ink">{passenger}</span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="board-label text-ink-muted">Request</span>
          <span className="mono text-ink">{requestId}</span>
        </div>
        <div aria-hidden className="relative h-10 w-[148px] overflow-hidden">
          {BARS.map(([l, w]) => (
            <span key={l} className="absolute top-0 h-10 bg-ink" style={{ left: l, width: w }} />
          ))}
        </div>
        <div className="min-h-2 flex-1" />
        <Button className="w-full" onClick={approve} loading={busy}>
          {busy ? "Executing" : "Approve"}
        </Button>
        <Button className="w-full" variant="Secondary" onClick={onReject} disabled={busy}>
          Reject
        </Button>
        {needsPasskey && (
          <p className="caption text-ink-muted">Over your {limitLabel} limit, so we’ll ask for your passkey.</p>
        )}
      </div>

      <Sheet
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="Approve this transfer?"
        description={`${from.code} → ${to.code}. Nothing moves until you confirm.`}
        footer={
          <>
            <Button
              className="flex-1"
              onClick={() => {
                setReviewOpen(false);
                if (needsPasskey) setPasskeyOpen(true);
                else onApprove();
              }}
            >
              {needsPasskey ? "Continue to passkey" : "Approve"}
            </Button>
            <Button variant="Secondary" onClick={() => setReviewOpen(false)}>
              Cancel
            </Button>
          </>
        }
      >
        <dl className="flex flex-col divide-y divide-rule rounded-lg border border-rule">
          {fields.map((f) => (
            <div key={f.label} className="flex items-baseline justify-between gap-3 px-4 py-2.5">
              <dt className="caption text-ink-muted">{f.label}</dt>
              <dd className={cn("text-right body-sm-strong", f.tone === "secure" ? "text-secure" : "text-ink")}>{f.value}</dd>
            </div>
          ))}
        </dl>
        <p className="caption text-ink-muted">
          From {from.account} to {to.account}. Request <span className="mono">{requestId}</span>.
        </p>
      </Sheet>

      <PasskeyDialog
        open={passkeyOpen}
        onClose={() => setPasskeyOpen(false)}
        onConfirm={() => {
          setPasskeyOpen(false);
          onApprove();
        }}
        amountLabel={amountLabel}
        limitLabel={limitLabel}
        requestId={requestId}
      />
    </article>
  );
}

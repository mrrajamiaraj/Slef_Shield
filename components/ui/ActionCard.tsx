import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import Icon from "./Icon";
import StatusPill from "./StatusPill";
import TierBadge, { type Tier } from "./TierBadge";

export type ActionAccount = { code: string; name: string; meta: string; tone: "home" | "host" };

/**
 * The only way money moves. Shows what, how much, which accounts, why,
 * runway effect, safety checks and expiry. Footer holds Reject / Change / Approve.
 */
export default function ActionCard({
  tier = 2,
  expiry,
  title,
  subtitle,
  from,
  to,
  details,
  reason,
  runway,
  checks,
  footer,
  children,
  className,
}: {
  tier?: Tier;
  expiry?: string;
  title: string;
  subtitle?: string;
  from?: ActionAccount;
  to?: ActionAccount;
  details?: Array<{ label: string; value: string; strong?: boolean }>;
  reason?: string;
  runway?: { before: number; after: number; delta: number };
  checks?: Array<{ label: string; rule: string }>;
  footer: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const Account = ({ a }: { a: ActionAccount }) => (
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-md caption-strong text-on-primary",
          a.tone === "home" ? "bg-fx-home" : "bg-fx-host",
        )}
      >
        {a.code}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="body-sm-strong truncate text-ink">{a.name}</span>
        <span className="caption text-ink-muted">{a.meta}</span>
      </span>
    </div>
  );

  return (
    <article className={cn("flex flex-col overflow-hidden rounded-xl border border-rule bg-surface shadow-level-1", className)}>
      <div className="flex flex-col gap-3.5 px-5 py-[22px] sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <TierBadge tier={tier} />
          <span className="flex-1" />
          {expiry && (
            <span className="flex items-center gap-1.5 caption text-ink-muted">
              <Icon name="clock" size={14} />
              Expires in {expiry}
            </span>
          )}
        </div>
        <h3 className="heading-2 text-ink">{title}</h3>
        {subtitle && <p className="body-sm text-ink-muted">{subtitle}</p>}
      </div>

      {from && to && (
        <div className="flex flex-wrap items-center gap-3 bg-bg px-5 py-4 sm:px-6">
          <Account a={from} />
          <Icon name="arrow-right" size={20} className="text-ink-muted" label="to" />
          <Account a={to} />
        </div>
      )}

      {children}

      {(details || reason) && (
        <div className="flex flex-col px-5 py-2 sm:px-6">
          {details?.map((d) => (
            <div key={d.label} className="flex items-center gap-4 border-b border-rule py-2.5">
              <span className="flex-1 body-sm text-ink-muted">{d.label}</span>
              <span className={d.strong ? "figure-m text-ink" : "mono text-ink-soft"}>{d.value}</span>
            </div>
          ))}
          {reason && (
            <div className="flex flex-col gap-1 pb-1.5 pt-3.5">
              <span className="overline text-ink-muted">Why</span>
              <p className="body-sm text-ink-soft">{reason}</p>
            </div>
          )}
        </div>
      )}

      {runway && (
        <div className="flex flex-wrap items-center gap-3 bg-primary-wash px-5 py-4 sm:px-6">
          <span className="body-sm-strong text-primary-pressed">Runway effect</span>
          <span className="flex-1" />
          <span className="figure-m text-ink-muted">{runway.before.toFixed(1)} mo</span>
          <Icon name="arrow-right" size={16} className="text-primary" label="becomes" />
          <span className="figure-m text-primary">{runway.after.toFixed(1)} mo</span>
          <StatusPill status="Safe" label={`${runway.delta > 0 ? "+" : ""}${runway.delta.toFixed(1)}`} />
        </div>
      )}

      {checks && (
        <div className="flex flex-col gap-2 px-5 py-4 sm:px-6">
          <p className="overline text-ink-muted">
            Safety layer · {checks.length} of {checks.length} passed
          </p>
          <ul className="flex flex-col gap-2">
            {checks.map((c) => (
              <li key={c.rule} className="flex items-center gap-2">
                <Icon name="check" size={16} className="text-secure" />
                <span className="flex-1 caption text-ink-soft">{c.label}</span>
                <span className="mono text-ink-subtle">{c.rule}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-rule px-5 py-4 sm:px-6">{footer}</div>
    </article>
  );
}

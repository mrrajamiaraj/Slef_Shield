import { cn } from "@/lib/cn";
import StatusPill, { type Status } from "./StatusPill";

export default function ObligationRow({
  month,
  day,
  title,
  meta,
  amount,
  status,
  statusLabel,
  className,
}: {
  month: string;
  day: string;
  title: string;
  meta: string;
  amount: string;
  status: Status;
  statusLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3 border-b border-rule py-3 last:border-b-0 sm:gap-4", className)}>
      <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-md bg-bg" aria-label={`${day} ${month}`}>
        <span className="overline text-ink-muted" aria-hidden>{month}</span>
        <span className="font-serif text-[20px] font-semibold leading-[22px] text-ink" aria-hidden>{day}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="body-sm-strong truncate text-ink">{title}</p>
        <p className="caption truncate text-ink-muted">{meta}</p>
        <p className="figure-m text-ink sm:hidden">{amount}</p>
      </div>
      <p className="figure-m hidden shrink-0 text-ink sm:block">{amount}</p>
      <StatusPill status={status} label={statusLabel} />
    </div>
  );
}

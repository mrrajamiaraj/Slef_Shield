import { cn } from "@/lib/cn";

export type StampType = "Recorded" | "Approved" | "Blocked" | "Expired";

const style: Record<StampType, { color: string; round: boolean; rotate: string }> = {
  Recorded: { color: "border-primary text-primary", round: false, rotate: "rotate-6" },
  Approved: { color: "border-secure text-secure", round: true, rotate: "-rotate-[4deg]" },
  Blocked: { color: "border-critical text-critical", round: false, rotate: "rotate-3" },
  Expired: { color: "border-caution text-caution", round: true, rotate: "-rotate-[7deg]" },
};

/** Every action-record entry is stamped like a passport page. */
export default function PassportStamp({
  type,
  date,
  reference,
  className,
}: {
  type: StampType;
  date: string;
  reference: string;
  className?: string;
}) {
  const s = style[type];
  return (
    <div
      className={cn("flex size-[176px] shrink-0 items-center justify-center", className)}
      role="img"
      aria-label={`${type} · ${date} · ${reference}`}
    >
      <div
        aria-hidden
        className={cn(
          "relative flex flex-col items-center justify-center gap-0.5 border-[3px] px-2.5 opacity-[0.88]",
          s.color,
          s.rotate,
          s.round ? "size-[140px] rounded-[70px]" : "h-24 w-[156px] rounded-[10px]",
        )}
      >
        <span
          className={cn(
            "absolute left-[3px] top-[3px] border",
            s.color,
            s.round ? "size-[128px] rounded-[64px]" : "h-[84px] w-[144px] rounded-[6px]",
          )}
        />
        <span className="board-heading opacity-90">{type}</span>
        <span className="font-board-mono text-[11px] font-bold uppercase leading-5 tracking-[0.44px] opacity-85">{date}</span>
        <span className="board-label opacity-85">{reference}</span>
      </div>
    </div>
  );
}

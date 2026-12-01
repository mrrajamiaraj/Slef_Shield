import { cn } from "@/lib/cn";
import Icon from "./Icon";

/** Brand mark: the shield holds a check. `compact` shows the mark only (icon rail). */
export default function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary">
        <Icon name="shield-check" size={20} />
      </span>
      <span
        className={cn(
          "font-serif text-[22px] font-semibold leading-none tracking-[-0.5px] text-ink",
          compact && "sr-only",
        )}
      >
        SelfShield
      </span>
    </span>
  );
}

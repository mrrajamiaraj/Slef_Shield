import { cn } from "@/lib/cn";

/**
 * One character on its own flap. With `animate` it flips once on mount (CSS `.flap-anim`, 600ms);
 * under prefers-reduced-motion the same class fades instead.
 */
export default function SplitFlap({
  char,
  size = "L",
  delay = 0,
  animate = true,
  className,
}: {
  char: string;
  size?: "L" | "S";
  delay?: number;
  animate?: boolean;
  className?: string;
}) {
  const L = size === "L";
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-block shrink-0 overflow-hidden bg-board-flap",
        L ? "h-[88px] w-[60px] rounded-[6px]" : "h-10 w-[26px] rounded-[3px]",
        className,
      )}
    >
      {/* top flap sheen */}
      <span className={cn("absolute inset-x-0 top-0 bg-board-ink opacity-5", L ? "h-11" : "h-5")} />
      <span
        className={cn(
          animate && "flap-anim",
          "absolute inset-0 flex items-center justify-center text-board-amber",
          L ? "board-digit-l" : "board-digit-s",
        )}
        style={{ animationDelay: `${delay}ms` }}
      >
        {char}
      </span>
      {/* seam + hinges */}
      <span className={cn("absolute inset-x-0 top-1/2 -translate-y-1/2 bg-board-seam", L ? "h-[2px]" : "h-px")} />
      <span className={cn("absolute left-0 bg-board-seam", L ? "top-10 h-2 w-[3px]" : "top-[18px] h-1 w-[2px]")} />
      <span className={cn("absolute right-0 bg-board-seam", L ? "top-10 h-2 w-[3px]" : "top-[18px] h-1 w-[2px]")} />
    </span>
  );
}

/** A row of flaps spelling a value, with an accessible text equivalent. */
export function SplitFlapText({
  value,
  size = "L",
  animate = true,
  className,
}: {
  value: string;
  size?: "L" | "S";
  animate?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-end", size === "L" ? "gap-1.5" : "gap-1", className)}>
      <span className="sr-only">{value}</span>
      {value.split("").map((c, i) => (
        <SplitFlap key={`${i}-${c}`} char={c} size={size} delay={i * 90} animate={animate} />
      ))}
    </span>
  );
}

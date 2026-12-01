import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import Icon from "./Icon";

/** Shown whenever the safety layer blocks a request: names the rule, explains it, offers an alternative. */
export default function BlockedNotice({
  rule,
  explanation,
  children,
  className,
}: {
  rule: string;
  explanation: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="note"
      className={cn(
        "flex flex-col gap-2 rounded-md border-l-[3px] border-prohibited bg-prohibited-tint px-4 py-3.5",
        className,
      )}
    >
      <p className="flex items-center gap-2 caption-strong text-prohibited">
        <Icon name="lock" size={16} />
        {rule}
      </p>
      <p className="caption text-ink-soft">{explanation}</p>
      {children}
    </div>
  );
}

import Link from "next/link";
import { cn } from "@/lib/cn";
import Icon, { type IconName } from "./Icon";

/** Sidebar destination. Default and Active; optional count badge; collapses to icon-only in the rail. */
export default function NavItem({
  href,
  onClick,
  icon,
  label,
  active = false,
  count,
  className,
}: {
  href?: string;
  onClick?: () => void;
  icon: IconName;
  label: string;
  active?: boolean;
  count?: number;
  className?: string;
}) {
  const classes = cn(
    "relative flex h-10 w-full items-center gap-3 rounded-md px-3 text-left",
    "xl:justify-start max-xl:justify-center",
    active
      ? "border border-rule bg-surface body-sm-strong text-ink shadow-level-1"
      : "body-sm text-ink-soft hover:bg-primary-wash",
    className,
  );
  const inner = (
    <>
      <Icon name={icon} size={20} className="shrink-0" />
      <span className="min-w-0 flex-1 truncate max-xl:sr-only">{label}</span>
      {count !== undefined && (
        <span
          className={cn(
            "rounded-pill bg-caution-tint px-[7px] py-px mono text-caution",
            "max-xl:absolute max-xl:-right-1 max-xl:-top-1 max-xl:px-1.5 max-xl:py-0 max-xl:text-[11px] max-xl:leading-4",
          )}
        >
          {count}
          <span className="sr-only"> waiting</span>
        </span>
      )}
    </>
  );
  if (href) {
    return (
      <Link href={href} aria-current={active ? "page" : undefined} className={classes} title={label}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={classes} title={label}>
      {inner}
    </button>
  );
}

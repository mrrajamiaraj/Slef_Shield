import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import Icon from "./Icon";

export default function CardHeader({
  title,
  caption,
  link,
  href,
  action,
  as: Heading = "h2",
  linkClassName = "text-primary",
  className,
}: {
  title: string;
  caption?: string;
  link?: string;
  href?: string;
  /** Custom right-hand control instead of the link. */
  action?: ReactNode;
  as?: "h2" | "h3";
  /** Colour of the header link; screens with a terminal accent pass "text-zone-deep". */
  linkClassName?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start gap-4", className)}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Heading className="title text-ink">{title}</Heading>
        {caption && <p className="caption text-ink-muted">{caption}</p>}
      </div>
      {action}
      {link && href && (
        <Link href={href} className={cn("inline-flex shrink-0 items-center gap-1 caption-strong hover:underline", linkClassName)}>
          {link}
          <Icon name="chevron-right" size={14} />
        </Link>
      )}
    </div>
  );
}

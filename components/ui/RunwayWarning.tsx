import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import Button, { type ButtonVariant } from "./Button";
import Icon from "./Icon";

export type WarningAction = { label: string; variant?: ButtonVariant; onClick?: () => void; hideOnMobile?: boolean };

/**
 * Cause in plain language, at least two responses, and what is still covered.
 * Below 768 px it uses the Figma mobile layout: icon inline with a shorter title,
 * shorter body, and full-width stacked buttons.
 */
export default function RunwayWarning({
  severity = "Watch",
  title,
  cause,
  covered,
  mobileTitle,
  mobileCause,
  actions,
  extra,
  className,
}: {
  severity?: "Watch" | "Risk";
  title: string;
  cause: string;
  covered?: string;
  mobileTitle?: string;
  mobileCause?: string;
  actions: WarningAction[];
  /** Rendered after the buttons, e.g. a "Why?" popover. */
  extra?: ReactNode;
  className?: string;
}) {
  const isRisk = severity === "Risk";
  const iconName = isRisk ? "alert" : "trend-down";
  const iconTone = isRisk ? "text-critical" : "text-caution";
  return (
    <section
      aria-label={isRisk ? "Runway at risk" : "Runway watch"}
      className={cn(
        "flex gap-4 rounded-lg px-4 py-3.5 md:p-5",
        isRisk ? "bg-critical-tint" : "bg-caution-tint",
        className,
      )}
    >
      <span className={cn("hidden size-10 shrink-0 items-center justify-center rounded-pill bg-surface md:flex", iconTone)}>
        <Icon name={iconName} size={20} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5 md:gap-1.5">
        <p className="sr-only">{isRisk ? "At risk:" : "Watch:"}</p>
        <h2 className="flex items-center gap-2 body-sm-strong text-ink md:title">
          <Icon name={iconName} size={18} className={cn("shrink-0 md:hidden", iconTone)} />
          {mobileTitle ? (
            <>
              <span className="md:hidden">{mobileTitle}</span>
              <span className="max-md:hidden">{title}</span>
            </>
          ) : (
            title
          )}
        </h2>
        <p className="caption text-ink-soft md:body-sm">
          {mobileCause ? (
            <>
              <span className="md:hidden">{mobileCause}</span>
              <span className="max-md:hidden">{cause}</span>
            </>
          ) : (
            cause
          )}
        </p>
        {covered && (
          <p className={cn("flex items-center gap-1.5 pt-1 caption-strong text-secure", mobileCause && "max-md:hidden")}>
            <Icon name="shield-check" size={16} />
            {covered}
          </p>
        )}
        <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:pt-2.5">
          {actions.map((a) => (
            <Button
              key={a.label}
              size="Small"
              variant={a.variant ?? "Primary"}
              onClick={a.onClick}
              className={cn("max-md:w-full", a.hideOnMobile && "max-md:hidden")}
            >
              {a.label}
            </Button>
          ))}
          {extra}
        </div>
      </div>
    </section>
  );
}

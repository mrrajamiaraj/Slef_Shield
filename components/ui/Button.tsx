import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import Icon, { type IconName } from "./Icon";

export type ButtonVariant = "Primary" | "Secondary" | "Ghost" | "Danger";
export type ButtonSize = "Large" | "Small";

const variantClass: Record<ButtonVariant, string> = {
  Primary: "bg-primary text-on-primary border border-transparent hover:bg-primary-pressed",
  Secondary: "bg-surface text-ink border border-border-strong hover:bg-surface-alt",
  Ghost: "text-primary border border-transparent hover:bg-primary-wash",
  Danger: "bg-critical-tint text-critical border border-transparent hover:border-critical",
};

const sizeClass: Record<ButtonSize, string> = {
  Large: "h-12 px-5 body-sm-strong gap-2",
  Small: "h-9 px-3.5 caption-strong gap-1.5",
};

/** Default, hover, pressed (scale 0.98), focus-visible (global outline), disabled and loading. */
export function buttonClasses(variant: ButtonVariant = "Primary", size: ButtonSize = "Large", className?: string) {
  return cn(
    "relative inline-flex items-center justify-center whitespace-nowrap rounded-md",
    "transition-[background-color,border-color,color,transform] duration-[120ms] ease-[cubic-bezier(0.2,0,0,1)]",
    "active:scale-[0.98] motion-reduce:active:scale-100",
    "disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
    variantClass[variant],
    sizeClass[size],
    className,
  );
}

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconRight?: IconName;
  loading?: boolean;
  children: ReactNode;
  className?: string;
};

type ButtonProps = Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">;

export default function Button({
  variant = "Primary",
  size = "Large",
  icon,
  iconRight,
  loading = false,
  disabled,
  children,
  className,
  type = "button",
  ...rest
}: ButtonProps) {
  const iconSize = size === "Large" ? 18 : 16;
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses(variant, size, className)}
      {...rest}
    >
      {/* While loading the label stays in place (invisible) so the button keeps its width. */}
      <span className={cn("inline-flex items-center", size === "Large" ? "gap-2" : "gap-1.5", loading && "invisible")}>
        {icon && <Icon name={icon} size={iconSize} />}
        <span>{children}</span>
        {iconRight && <Icon name={iconRight} size={iconSize} />}
      </span>
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Loader2 size={iconSize} strokeWidth={1.75} className="animate-spin motion-reduce:animate-none" aria-hidden />
          <span className="sr-only">Working</span>
        </span>
      )}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "Primary",
  size = "Large",
  icon,
  iconRight,
  children,
  className,
  external,
}: Omit<Common, "loading"> & { href: string; external?: boolean }) {
  const iconSize = size === "Large" ? 18 : 16;
  const inner = (
    <>
      {icon && <Icon name={icon} size={iconSize} />}
      <span>{children}</span>
      {iconRight && <Icon name={iconRight} size={iconSize} />}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClasses(variant, size, className)}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClasses(variant, size, className)}>
      {inner}
    </Link>
  );
}

import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import Icon, { type IconName } from "./Icon";

export type ButtonVariant = "Primary" | "Secondary" | "Ghost" | "Danger";
export type ButtonSize = "Large" | "Small";

const variantClass: Record<ButtonVariant, string> = {
  Primary: "bg-primary text-on-primary hover:bg-primary-pressed",
  Secondary: "bg-surface text-ink border border-border-strong hover:bg-surface-alt",
  Ghost: "text-primary hover:bg-primary-wash",
  Danger: "bg-critical-tint text-critical hover:brightness-95",
};

const sizeClass: Record<ButtonSize, string> = {
  Large: "h-12 px-5 body-sm-strong gap-2",
  Small: "h-9 px-3.5 caption-strong gap-1.5",
};

export function buttonClasses(variant: ButtonVariant = "Primary", size: ButtonSize = "Large", className?: string) {
  return cn(
    "inline-flex items-center justify-center whitespace-nowrap rounded-md transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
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
      {loading ? (
        <Loader2 size={iconSize} strokeWidth={1.75} className="animate-spin" aria-hidden />
      ) : (
        icon && <Icon name={icon} size={iconSize} />
      )}
      <span>{children}</span>
      {iconRight && !loading && <Icon name={iconRight} size={iconSize} />}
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
}: Omit<Common, "loading"> & { href: string }) {
  const iconSize = size === "Large" ? 18 : 16;
  return (
    <Link href={href} className={buttonClasses(variant, size, className)}>
      {icon && <Icon name={icon} size={iconSize} />}
      <span>{children}</span>
      {iconRight && <Icon name={iconRight} size={iconSize} />}
    </Link>
  );
}

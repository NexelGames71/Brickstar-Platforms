import React from "react";
import { cn } from "@/lib/utils";

/* ── Button ── */
type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-bg font-semibold hover:bg-accent-hover shadow-[0_4px_20px_rgba(242,140,40,0.25)] hover:shadow-[0_6px_30px_rgba(242,140,40,0.5)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 focus-visible:ring-accent",
  secondary:
    "border border-border text-text-primary bg-surface/70 backdrop-blur-md hover:bg-surface-raised hover:border-accent/40 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 focus-visible:ring-border",
  ghost:
    "text-text-muted hover:text-text-primary hover:bg-surface-raised active:scale-[0.98] transition-all duration-200 focus-visible:ring-border",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm rounded-[var(--radius-md)]",
  md: "h-11 px-5 text-sm rounded-[var(--radius-md)]",
  lg: "h-12 px-6 text-base rounded-[var(--radius-lg)]",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        "disabled:pointer-events-none disabled:opacity-50",
        "min-h-[44px] min-w-[44px]",
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/* ── LinkButton (anchor styled as button) ── */
interface LinkButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  external?: boolean;
}

export function LinkButton({
  variant = "primary",
  size = "md",
  external,
  className,
  children,
  ...props
}: LinkButtonProps) {
  return (
    <a
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors no-underline",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        "min-h-[44px] min-w-[44px]",
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      {...(external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
      {...props}
    >
      {children}
      {external && (
        <span className="sr-only">(opens in a new tab)</span>
      )}
    </a>
  );
}

/* ── Container ── */
interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: React.ElementType;
  size?: "default" | "narrow" | "wide" | "full";
}

const containerSizes = {
  narrow: "max-w-4xl mx-auto",
  default: "w-full max-w-none",
  wide: "w-full max-w-none",
  full: "w-full max-w-none",
};

export function Container({
  as: Component = "div",
  size = "default",
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn("w-full px-6 sm:px-10 lg:px-16 xl:px-24", containerSizes[size], className)}
      {...props}
    >
      {children}
    </Component>
  );
}

/* ── Section ── */
interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  bg?: "default" | "surface" | "raised";
}

const sectionBg = {
  default: "bg-bg",
  surface: "bg-surface",
  raised: "bg-surface-raised",
};

export function Section({ bg = "default", className, children, ...props }: SectionProps) {
  return (
    <section className={cn("py-16 sm:py-20 lg:py-24", sectionBg[bg], className)} {...props}>
      {children}
    </section>
  );
}

/* ── SectionHeading ── */
interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({ title, subtitle, align = "center", className }: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-10 sm:mb-12",
        align === "center" ? "text-center" : "text-left",
        className,
      )}
    >
      <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">{title}</h2>
      {subtitle && (
        <p className="mt-3 text-lg text-text-muted max-w-2xl mx-auto">{subtitle}</p>
      )}
    </div>
  );
}

/* ── Badge / StatusTag ── */
type BadgeVariant = "default" | "accent" | "success" | "warning";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const badgeVariants: Record<BadgeVariant, string> = {
  default: "bg-surface-raised text-text-muted border-border",
  accent: "bg-accent-muted text-accent border-accent/30",
  success: "bg-success/15 text-success border-success/30",
  warning: "bg-warning/15 text-warning border-warning/30",
};

export function Badge({ variant = "default", className, children, ...props }: BadgeProps) {
  const showBeacon = variant === "accent" || variant === "success";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide transition-colors",
        badgeVariants[variant],
        className,
      )}
      {...props}
    >
      {showBeacon && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-current" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}

/* ── EmptyState ── */
interface EmptyStateProps {
  title: string;
  description?: string;
  className?: string;
}

export function EmptyState({ title, description, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-border bg-surface p-12 text-center transition-all duration-300 hover:border-border/80",
        className,
      )}
      role="status"
    >
      <h3 className="text-lg font-medium text-text-primary">{title}</h3>
      {description && <p className="mt-2 text-sm text-text-muted">{description}</p>}
    </div>
  );
}

/* ── Card ── */
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
}

export function Card({ hover = false, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] border border-border bg-surface overflow-hidden",
        hover && "transition-all duration-300 hover:border-accent/50 hover:shadow-[0_12px_36px_rgba(0,0,0,0.6)] hover:-translate-y-1.5 group cursor-pointer",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

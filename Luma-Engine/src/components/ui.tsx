import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { clsx } from "clsx";

export function cn(...values: Array<string | false | null | undefined>) {
  return clsx(values);
}

export function Container({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("w-full px-5 sm:px-8 lg:px-12", className)} {...props}>
      {children}
    </div>
  );
}

export function Section({
  className,
  children,
  id,
}: {
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className={cn("py-20 sm:py-24 lg:py-32", className)}>
      {children}
    </section>
  );
}

interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: "primary" | "secondary";
  external?: boolean;
}

export function LinkButton({
  href,
  variant = "primary",
  external,
  className,
  children,
  ...props
}: LinkButtonProps) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-luma focus-visible:ring-offset-2 focus-visible:ring-offset-ink",
        variant === "primary"
          ? "bg-luma text-[#101216] shadow-[0_12px_35px_rgba(93,236,184,0.16)] hover:-translate-y-0.5 hover:bg-luma-bright"
          : "border border-white/12 bg-white/[0.04] text-white hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.07]",
        className,
      )}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...props}
    >
      {children}
      {external && <span aria-label="opens in a new tab">↗</span>}
    </a>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-5 text-xs font-semibold uppercase tracking-[0.24em] text-luma">
      {children}
    </p>
  );
}

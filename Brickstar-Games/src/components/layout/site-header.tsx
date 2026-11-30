"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { siteConfig, mainNavItems } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close on Escape
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileOpen) {
        setMobileOpen(false);
      }
    },
    [mobileOpen],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Lock body scroll when mobile menu open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/90 backdrop-blur-md w-full">
      <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-24">
        <nav className="flex h-20 items-center justify-between" aria-label="Main navigation">
          {/* Brand lockup */}
          <Link href="/" className="flex items-center gap-3.5 group" aria-label="Brickstar Games home">
            <Image
              src="/images/logo-mark.png"
              alt=""
              width={40}
              height={40}
              className="object-contain group-hover:scale-110 group-hover:drop-shadow-[0_0_16px_rgba(225,29,36,0.6)] transition-all duration-300"
              priority
            />
            <span className="text-xl font-bold tracking-tight text-text-primary group-hover:text-accent transition-colors duration-200">
              {siteConfig.name}
            </span>
          </Link>

          {/* Desktop nav */}
          <ul className="hidden md:flex items-center gap-2" role="list">
            {mainNavItems.map((item) => {
              const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "px-4 py-2 rounded-[var(--radius-md)] text-sm font-medium transition-all duration-200 hover:-translate-y-0.5",
                      active
                        ? "text-accent bg-accent-muted font-semibold shadow-[0_0_15px_rgba(242,140,40,0.15)]"
                        : "text-text-muted hover:text-text-primary hover:bg-surface-raised",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Mobile menu button */}
          <button
            type="button"
            className="md:hidden flex items-center justify-center w-11 h-11 rounded-[var(--radius-md)] text-text-muted hover:text-text-primary hover:bg-surface-raised transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="8" x2="20" y2="8" />
                <line x1="4" y1="16" x2="20" y2="16" />
              </svg>
            )}
          </button>
        </nav>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="md:hidden fixed inset-0 top-20 z-40 bg-bg/95 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="w-full px-6 sm:px-10 py-6">
            <ul className="flex flex-col gap-2" role="list">
              {mainNavItems.map((item) => {
                const active =
                  pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "block px-4 py-3 rounded-[var(--radius-md)] text-base font-medium transition-colors",
                        active
                          ? "text-accent bg-accent-muted"
                          : "text-text-muted hover:text-text-primary hover:bg-surface-raised",
                      )}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}

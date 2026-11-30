"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navItems, siteConfig } from "@/lib/site-config";
import { cn, LinkButton } from "@/components/ui";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", close);
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.removeEventListener("keydown", close);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.07] bg-ink/85 backdrop-blur-xl">
      <div className="flex h-20 w-full items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-3" aria-label="Luma Engine home">
          <Image src="/images/luma_icon.png" alt="" width={38} height={38} priority className="object-contain" />
          <span className="text-sm font-bold tracking-[0.16em] text-white">LUMA ENGINE</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm transition-colors",
                  active ? "bg-white/[0.08] text-white" : "text-slate hover:text-white",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          {siteConfig.docsUrl ? (
            <a href={siteConfig.docsUrl} className="px-4 py-2 text-sm text-slate hover:text-white" target="_blank" rel="noreferrer">
              Documentation ↗
            </a>
          ) : (
            <Link href="/documentation" className="px-4 py-2 text-sm text-slate hover:text-white">
              Documentation
            </Link>
          )}
        </nav>

        <div className="hidden lg:block">
          <LinkButton href="/download" className="min-h-10 px-5 py-2">
            Get Luma
          </LinkButton>
        </div>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="text-xl">{open ? "×" : "☰"}</span>
        </button>
      </div>

      {open && (
        <div className="fixed inset-x-0 top-20 bottom-0 bg-ink px-5 py-8 lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="border-b border-white/[0.07] py-5 text-xl font-semibold"
              >
                {item.label}
              </Link>
            ))}
            {siteConfig.docsUrl ? (
              <a href={siteConfig.docsUrl} className="border-b border-white/[0.07] py-5 text-xl font-semibold" target="_blank" rel="noreferrer">
                Documentation ↗
              </a>
            ) : (
              <Link href="/documentation" onClick={() => setOpen(false)} className="border-b border-white/[0.07] py-5 text-xl font-semibold">
                Documentation
              </Link>
            )}
            <LinkButton href="/download" className="mt-8">Get Luma Engine</LinkButton>
          </nav>
        </div>
      )}
    </header>
  );
}

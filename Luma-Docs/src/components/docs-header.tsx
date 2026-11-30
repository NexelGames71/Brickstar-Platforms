"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { docPages, getDocHref } from "@/content/docs";
import { site } from "@/lib/site";

export function DocsHeader() {
  const pathname = usePathname();
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return docPages
      .filter((page) =>
        [
          page.title,
          page.description,
          page.group,
          ...page.sections.flatMap((section) => [
            section.title,
            ...(section.paragraphs ?? []),
            ...(section.bullets ?? []),
            section.callout ?? "",
          ]),
        ].join(" ").toLowerCase().includes(normalized),
      )
      .slice(0, 5);
  }, [query]);

  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
        setOpen(true);
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyboard);
    return () => document.removeEventListener("keydown", handleKeyboard);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-doc-bg/90 backdrop-blur-xl">
      <div className="flex h-[72px] w-full items-center justify-between gap-4 px-4 sm:px-7 lg:px-8">
        <Link href="/" aria-label="Luma Engine Documentation home" className="flex shrink-0 items-center gap-3">
          <Image src="/images/luma_icon.png" alt="" width={34} height={34} priority />
          <span className="hidden text-sm font-bold tracking-[0.12em] text-white sm:inline">LUMA</span>
          <span className="hidden border-l border-white/15 pl-3 text-sm text-doc-muted md:inline">Documentation</span>
        </Link>

        <nav aria-label="Product navigation" className="hidden shrink-0 items-center gap-1 xl:flex">
          <Link
            href="/"
            aria-current={pathname === "/release-status" ? undefined : "page"}
            className={`rounded-md px-3 py-2 text-sm transition ${
              pathname === "/release-status" ? "text-doc-muted hover:text-white" : "bg-white/[0.07] text-white"
            }`}
          >
            Documentation
          </Link>
          <Link
            href="/release-status"
            aria-current={pathname === "/release-status" ? "page" : undefined}
            className={`rounded-md px-3 py-2 text-sm transition ${
              pathname === "/release-status" ? "bg-white/[0.07] text-white" : "text-doc-muted hover:text-white"
            }`}
          >
            What&apos;s new
          </Link>
          <Link
            href="/getting-started"
            aria-current={pathname === "/getting-started" ? "page" : undefined}
            className={`rounded-md px-3 py-2 text-sm transition ${
              pathname === "/getting-started" ? "bg-white/[0.07] text-white" : "text-doc-muted hover:text-white"
            }`}
          >
            Learn
          </Link>
        </nav>

        <div className="relative w-full max-w-[460px] flex-1">
          <label htmlFor="docs-search" className="sr-only">Search documentation</label>
          <div className="flex h-10 items-center gap-3 rounded-lg border border-white/10 bg-white/[0.035] px-3 text-doc-muted transition focus-within:border-doc-accent/50 focus-within:bg-white/[0.06]">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4 4" />
            </svg>
            <input
              ref={searchRef}
              id="docs-search"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(Boolean(query.trim()))}
              onKeyDown={(event) => {
                if (event.key === "Escape") setOpen(false);
              }}
              placeholder="Search documentation..."
              autoComplete="off"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-doc-muted/70"
              aria-controls="docs-search-results"
              aria-autocomplete="list"
            />
            <kbd className="hidden whitespace-nowrap rounded border border-white/10 px-1.5 py-0.5 text-[10px] sm:inline">Ctrl K</kbd>
          </div>
          {open && query.trim() && (
            <div
              id="docs-search-results"
              className="absolute inset-x-0 top-[calc(100%+8px)] overflow-hidden rounded-xl border border-white/10 bg-[#11151c] p-1.5 shadow-2xl"
            >
              {results.length ? (
                <ul>
                  {results.map((page) => (
                    <li key={page.slug}>
                      <Link
                        href={getDocHref(page.slug)}
                        onClick={() => {
                          setOpen(false);
                          setQuery("");
                        }}
                        className="block rounded-lg px-3 py-3 hover:bg-white/[0.06]"
                      >
                        <span className="block text-sm font-medium text-white">{page.title}</span>
                        <span className="mt-1 block line-clamp-1 text-xs text-doc-muted">{page.description}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-4 text-sm text-doc-muted">No matching documentation pages.</p>
              )}
            </div>
          )}
        </div>

        {site.engineUrl ? (
          <a
            href={site.engineUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden shrink-0 items-center gap-2 text-sm font-medium text-doc-muted transition hover:text-white sm:flex"
          >
            Luma Engine <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <span className="hidden shrink-0 rounded-full border border-doc-accent/20 bg-doc-accent/[0.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-doc-accent sm:block">
            Preview
          </span>
        )}
      </div>
    </header>
  );
}

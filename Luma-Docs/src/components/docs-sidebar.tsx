"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { docPages, getDocHref, navigationGroups } from "@/content/docs";

function NavigationLinks({ filter }: { filter: string }) {
  const pathname = usePathname();
  const normalizedFilter = filter.trim().toLowerCase();
  const groups = navigationGroups
    .map((group) => ({
      ...group,
      pages: group.slugs.flatMap((slug) => {
        const page = docPages.find((item) => item.slug === slug);
        if (
          !page ||
          (normalizedFilter &&
            !`${page.title} ${page.description}`.toLowerCase().includes(normalizedFilter))
        ) {
          return [];
        }
        return [page];
      }),
    }))
    .filter((group) => group.pages.length > 0);

  return (
    <nav aria-label="Documentation navigation" className="space-y-7">
      {groups.map((group) => (
        <div key={group.title}>
          <h2 className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-doc-muted/65">
            {group.title}
          </h2>
          <ul className="space-y-1">
            {group.pages.map((page) => {
              const active = pathname === getDocHref(page.slug);
              return (
                <li key={page.slug}>
                  <Link
                    href={getDocHref(page.slug)}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-md border-l-2 px-3 py-2 text-[13px] transition ${
                      active
                        ? "border-doc-accent bg-white/[0.055] font-medium text-white"
                        : "border-transparent text-doc-muted hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    {page.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {groups.length === 0 && (
        <p className="px-3 text-sm text-doc-muted">No guides match that title.</p>
      )}
    </nav>
  );
}

function SidebarPanel({
  filter,
  filterId,
  onFilterChange,
}: {
  filter: string;
  filterId: string;
  onFilterChange: (value: string) => void;
}) {
  return (
    <>
      <div className="mb-6 border-b border-white/[0.08] pb-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-doc-accent">Luma developer docs</p>
        <h2 className="mt-3 text-lg font-semibold tracking-tight text-white">Learn the engine.</h2>
        <p className="mt-2 text-xs leading-5 text-doc-muted">
          Guides and technical direction for creating with Luma.
        </p>
        <div className="mt-4 flex items-center justify-between rounded-md border border-white/[0.08] bg-white/[0.025] px-3 py-2">
          <span className="text-[11px] text-doc-muted">Documentation channel</span>
          <span className="rounded bg-doc-accent/[0.12] px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-doc-accent">Preview</span>
        </div>
      </div>

      <label htmlFor={filterId} className="sr-only">Filter documentation by title</label>
      <div className="mb-6 flex h-9 items-center gap-2 rounded-md border border-white/10 bg-[#080a0d] px-3 focus-within:border-doc-accent/40">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-doc-muted" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4 4" />
        </svg>
        <input
          id={filterId}
          type="search"
          value={filter}
          onChange={(event) => onFilterChange(event.target.value)}
          placeholder="Filter guides"
          className="w-full bg-transparent text-xs text-white outline-none placeholder:text-doc-muted/65"
        />
      </div>

      <NavigationLinks filter={filter} />
    </>
  );
}

export function DocsSidebar() {
  const [filter, setFilter] = useState("");

  return (
    <>
      <details className="rounded-lg border border-white/10 bg-[#0e1116] lg:hidden">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium text-white">
          <span className="text-doc-accent">☰</span>
          <span className="ml-3">Browse Luma documentation</span>
          <span className="float-right text-doc-muted">⌄</span>
        </summary>
        <div className="border-t border-white/[0.08] p-4">
          <SidebarPanel
            filter={filter}
            filterId="docs-filter-mobile"
            onFilterChange={setFilter}
          />
        </div>
      </details>
      <div className="hidden lg:block">
        <SidebarPanel
          filter={filter}
          filterId="docs-filter-desktop"
          onFilterChange={setFilter}
        />
      </div>
    </>
  );
}

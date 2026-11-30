import Link from "next/link";
import type { DocPage } from "@/content/docs";
import { docPages, getDocHref } from "@/content/docs";
import { DocsSidebar } from "@/components/docs-sidebar";

export function DocsFrame({
  page,
  children,
}: {
  page: DocPage;
  children: React.ReactNode;
}) {
  const isOverview = page.slug === "overview";
  const relatedPages = docPages.filter(
    (item) => item.slug !== page.slug && item.group === page.group,
  );

  return (
    <div className="min-h-[calc(100vh-72px)] w-full">
      <div className="grid min-h-[calc(100vh-72px)] w-full lg:grid-cols-[270px_minmax(0,1fr)]">
        <aside className="border-b border-white/[0.08] bg-[#0c0e12] px-4 py-4 lg:sticky lg:top-[72px] lg:h-[calc(100vh-72px)] lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-5 lg:py-7">
          <DocsSidebar />
        </aside>

        <main className={`min-w-0 px-5 py-7 sm:px-8 lg:px-10 lg:py-9 ${isOverview ? "" : "xl:grid xl:grid-cols-[minmax(0,1fr)_210px] xl:gap-10 2xl:gap-14"}`}>
          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-doc-muted">
              <span>Developer</span>
              <span aria-hidden="true">/</span>
              <Link href="/" className="hover:text-white">Documentation</Link>
              <span aria-hidden="true">/</span>
              <span className="text-doc-muted/75">{page.title}</span>
            </div>
            {children}
            {!isOverview && relatedPages.length > 0 && (
              <div className="mt-14 border-t border-white/[0.08] pt-7">
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.15em] text-doc-muted">
                  In this section
                </p>
                <div className="flex flex-wrap gap-3">
                  {relatedPages.map((item) => (
                    <Link
                      key={item.slug}
                      href={getDocHref(item.slug)}
                      className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-doc-muted transition hover:border-doc-accent/40 hover:text-white"
                    >
                      {item.title} →
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <p className="mt-12 border-t border-white/[0.08] pt-5 text-xs text-doc-muted/70">
              Luma Engine is in active development. Documentation reflects the current announced direction and may change.
            </p>
          </div>

          {!isOverview && (
            <aside className="hidden xl:block">
              <nav aria-label="On this page" className="sticky top-28 border-l border-white/10 pl-4">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-doc-muted/70">
                  On this page
                </p>
                <ul className="space-y-2">
                  {page.sections.map((section) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="block text-xs leading-5 text-doc-muted transition hover:text-doc-accent"
                      >
                        {section.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}
        </main>
      </div>
    </div>
  );
}

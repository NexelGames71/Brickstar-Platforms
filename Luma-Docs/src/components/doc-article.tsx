import Link from "next/link";
import { docPages, getDocHref, type DocPage } from "@/content/docs";

export function DocArticle({ page }: { page: DocPage }) {
  return (
    <article>
      <header className="border-b border-white/[0.08] pb-8">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-doc-accent/20 bg-doc-accent/[0.08] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-doc-accent">
            {page.group}
          </span>
          <span className="text-xs text-doc-muted">Luma Engine · In development</span>
        </div>
        <h1 className="max-w-4xl text-4xl font-semibold leading-tight tracking-[-0.04em] text-white sm:text-5xl">
          {page.title}
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-7 text-doc-muted sm:text-lg sm:leading-8">
          {page.description}
        </p>
      </header>

      <div className="doc-prose">
        {page.sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-28">
            <h2>{section.title}</h2>
            {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {section.bullets && (
              <ul>
                {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
              </ul>
            )}
            {section.callout && (
              <div className="doc-callout" role="note">
                <span className="doc-callout-mark" aria-hidden="true">i</span>
                <p>{section.callout}</p>
              </div>
            )}
          </section>
        ))}
      </div>

      {page.slug === "overview" && (
        <section className="mt-14" aria-label="Documentation topics">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-doc-muted">
            Browse by topic
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {docPages.filter((item) => item.slug !== "overview").map((item) => (
              <Link
                key={item.slug}
                href={getDocHref(item.slug)}
                className="group rounded-xl border border-white/[0.08] bg-white/[0.02] p-5 transition hover:border-doc-accent/30 hover:bg-white/[0.04]"
              >
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-doc-accent">{item.group}</span>
                <span className="mt-2 block text-base font-medium text-white">{item.title}</span>
                <span className="mt-2 block text-sm leading-6 text-doc-muted">{item.description}</span>
                <span className="mt-4 inline-block text-xs text-doc-accent opacity-0 transition group-hover:opacity-100">Read guide →</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

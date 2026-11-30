import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] w-full max-w-[1200px] flex-col items-start justify-center px-5 sm:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-doc-accent">404 · Documentation</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-white">This page isn’t here.</h1>
      <p className="mt-3 max-w-lg text-doc-muted">The guide may have moved or is not published yet.</p>
      <Link href="/" className="mt-7 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-white hover:border-doc-accent/40">
        Back to documentation
      </Link>
    </div>
  );
}

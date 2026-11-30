import Link from "next/link";
import { siteConfig, mainNavItems } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface w-full" role="contentinfo">
      <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-24">
        <div className="py-12 sm:py-16">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            {/* Brand */}
            <div className="max-w-md">
              <p className="text-xl font-bold tracking-tight text-text-primary">{siteConfig.name}</p>
              <p className="mt-2 text-sm text-text-muted leading-relaxed">{siteConfig.tagline}</p>
            </div>

            {/* Nav links */}
            <nav aria-label="Footer navigation">
              <ul className="flex flex-wrap gap-x-8 gap-y-3" role="list">
                {mainNavItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm font-medium text-text-muted hover:text-accent transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Legal */}
          <div className="mt-12 flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-text-muted">{siteConfig.copyright}</p>
            <div className="flex gap-6">
              <Link href="/privacy" className="text-xs text-text-muted hover:text-text-primary transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-xs text-text-muted hover:text-text-primary transition-colors">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

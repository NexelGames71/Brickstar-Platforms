import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#0b0d10]">
      <div className="w-full px-5 py-14 sm:px-8 lg:px-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Image
              src="/images/luma_logo.png"
              alt="Luma Engine"
              width={190}
              height={126}
              className="h-[72px] w-[150px] object-contain object-left"
            />
            <p className="mt-4 max-w-sm text-sm leading-7 text-slate">
              Real-time creation technology for the next generation of games and interactive worlds.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white">Engine</p>
            <div className="mt-4 flex flex-col gap-3 text-sm text-slate">
              <Link className="hover:text-white" href="/features">Features</Link>
              <Link className="hover:text-white" href="/download">Download</Link>
              <Link className="hover:text-white" href="/news">Release notes</Link>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white">Resources</p>
            <div className="mt-4 flex flex-col gap-3 text-sm text-slate">
              {siteConfig.docsUrl ? (
                <a className="hover:text-white" href={siteConfig.docsUrl} target="_blank" rel="noreferrer">Documentation ↗</a>
              ) : (
                <Link className="hover:text-white" href="/documentation">Documentation</Link>
              )}
              {siteConfig.marketplaceUrl && <a className="hover:text-white" href={siteConfig.marketplaceUrl} target="_blank" rel="noreferrer">Marketplace ↗</a>}
              <Link className="hover:text-white" href="/community">Community</Link>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t border-white/[0.07] pt-6 text-xs text-slate sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Brickstar Games. All rights reserved.</p>
          {siteConfig.brickstarUrl && (
            <a href={siteConfig.brickstarUrl} className="hover:text-white" target="_blank" rel="noreferrer">
              Brickstar Games ↗
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}

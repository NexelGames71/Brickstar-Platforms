import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { DocsHeader } from "@/components/docs-header";
import { site } from "@/lib/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Documentation — Luma Engine", template: "%s — Luma Engine Docs" },
  description: site.description,
  icons: { icon: "/images/luma_icon.png" },
  openGraph: {
    title: "Luma Engine Documentation",
    description: site.description,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0c10",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geist.variable} data-scroll-behavior="smooth">
      <body>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-doc-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-doc-bg">
          Skip to content
        </a>
        <DocsHeader />
        <main id="main-content">{children}</main>
      </body>
    </html>
  );
}

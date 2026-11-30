export const siteConfig = {
  name: "Luma Engine",
  description:
    "A next-generation real-time 3D engine for developers, artists, and creators.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  docsUrl:
    process.env.NEXT_PUBLIC_DOCS_URL ||
    (process.env.NODE_ENV === "development" ? "http://localhost:3002" : ""),
  marketplaceUrl: process.env.NEXT_PUBLIC_MARKETPLACE_URL || "",
  communityUrl: process.env.NEXT_PUBLIC_COMMUNITY_URL || "",
  brickstarUrl: process.env.NEXT_PUBLIC_BRICKSTAR_URL || "",
};

export const navItems = [
  { label: "Download", href: "/download" },
  { label: "Features", href: "/features" },
  { label: "Showcase", href: "/showcase" },
  { label: "News", href: "/news" },
  { label: "Community", href: "/community", external: false },
] as const;

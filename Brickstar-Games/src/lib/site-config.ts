// Site-wide configuration — central source of truth for URLs, nav, and metadata
export const siteConfig = {
  name: "Brickstar Games",
  tagline: "Creating games and technology",
  description:
    "Brickstar Games is a game development studio creating original titles and building technology including the Luma Engine.",
  contactEmail: "gamesbrickstar@gmail.com",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  externalLinks: {
    lumaEngine: process.env.NEXT_PUBLIC_LUMA_ENGINE_URL || "",
    lumaDocs: process.env.NEXT_PUBLIC_LUMA_DOCS_URL || "",
    lumaMarketplace: process.env.NEXT_PUBLIC_LUMA_MARKETPLACE_URL || "",
  },
  socialLinks: [] as { label: string; url: string; icon?: string }[],
  copyright: `© ${new Date().getFullYear()} Brickstar Games. All rights reserved.`,
} as const;

export type NavItem = {
  label: string;
  href: string;
  external?: boolean;
};

export const mainNavItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Games", href: "/games" },
  { label: "Technology", href: "/technology" },
  { label: "News", href: "/news" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

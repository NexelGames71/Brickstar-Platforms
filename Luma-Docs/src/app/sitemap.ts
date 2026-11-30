import type { MetadataRoute } from "next";
import { docPages, getDocHref } from "@/content/docs";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return docPages.map((page) => ({
    url: `${site.url}${getDocHref(page.slug)}`,
  }));
}

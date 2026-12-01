import type { MetadataRoute } from "next";
import { productFamilies } from "@/lib/catalog";
import { guides } from "@/lib/guides";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["/", "/refurbished", "/guides", ...productFamilies.map(({ slug }) => `/inventory/${slug}`)]
      .map((path) => ({ url: new URL(path, siteUrl).href })),
    ...guides.map(({ slug, date }) => ({ url: new URL(`/guides/${slug}`, siteUrl).href, lastModified: date })),
  ];
}

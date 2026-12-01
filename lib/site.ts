import type { Metadata } from "next";

export const siteName = "Macs In Stock";
export const siteUrl = new URL("https://www.macsinstock.com");

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title: path === "/" ? { absolute: `${title} | ${siteName}` } : title,
    description,
    alternates: { canonical: new URL(path, siteUrl).href },
    openGraph: {
      title: `${title} | ${siteName}`,
      description,
      url: path,
      siteName,
      locale: "en_US",
      type: "website",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Macs In Stock Apple inventory tracker" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${siteName}`,
      description,
      images: ["/opengraph-image"],
    },
  };
}

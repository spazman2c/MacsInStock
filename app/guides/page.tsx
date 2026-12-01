import { GuideCards } from "@/components/guide-cards";
import { SiteHeader } from "@/components/site-chrome";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "Apple Store Pickup, Refurbished & Restock Guides",
  "Learn how to find Apple Store pickup stock, compare Apple Certified Refurbished Macs, and use browser restock alerts and stock history.",
  "/guides",
);

export default function GuidesPage() {
  return (
    <>
      <SiteHeader section="guides" />
      <main id="main-content" className="container innerPage guidesPage">
        <div className="editorialHero">
          <p className="eyebrow">Guides</p>
          <h1>Stock &amp; buying guides</h1>
          <p>Check the right configuration, read Apple’s stock quotes, and know what to expect when you order.</p>
        </div>
        <GuideCards headingLevel="h2" />
      </main>
    </>
  );
}

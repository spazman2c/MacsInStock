import { Activity, PackageCheck, Search } from "lucide-react";
import Link from "next/link";
import { GuideCards } from "@/components/guide-cards";
import { PickupInventory } from "@/components/pickup-inventory";
import { JsonLd, SiteHeader } from "@/components/site-chrome";
import { getInventoryCatalog } from "@/lib/apple";
import { productFamilies, productImage } from "@/lib/catalog";
import { pageMetadata, siteName, siteUrl } from "@/lib/site";

export const revalidate = 3600;
export const metadata = pageMetadata(
  "Apple Store Stock Tracker & Inventory",
  "Browse MacBook Pro, MacBook Pro PROLED, Mac mini, Mac Studio, and iPhone Duo configurations. Check local Apple Store pickup or shop refurbished Mac stock.",
  "/",
);

export default async function Home() {
  const catalog = await getInventoryCatalog().catch(() => null);

  return (
    <>
      <SiteHeader section="inventory" />
      <main id="main-content" className="container home">
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: siteName,
          url: siteUrl.href,
          description: metadata.description,
        }} />
        <section className="homeHero" aria-labelledby="home-title">
          <div className="homeHeroContent">
            <div className="heroLabel"><Activity size={15} aria-hidden="true" /> U.S. APPLE STORE TRACKER</div>
            <h1 id="home-title">Apple stock,<br /> <span>at a glance.</span></h1>
            <p>Browse Mac and iPhone configurations, find local Apple Store pickup, and see what’s shipping from Apple Certified Refurbished.</p>
            <div className="heroActions">
              <a href="#inventory" className="button"><Search size={17} aria-hidden="true" /> Browse inventory</a>
              <Link href="/refurbished" className="button heroSecondary"><PackageCheck size={17} aria-hidden="true" /> Refurbished stock</Link>
            </div>
          </div>
          <div className="heroArtwork">
            <img src="/products/hero-mac.webp" alt="MacBook Pro with Apple M6 chip" width={900} height={1125} fetchPriority="high" />
          </div>
        </section>

        <section className="familySection" aria-labelledby="family-heading">
          <div className="sectionHeading">
            <div><h2 id="family-heading">Browse by product</h2><p>Choose a product to see its configurations.</p></div>
          </div>
          <ul className="familyGrid">
            {productFamilies.map((family) => (
              <li key={family.slug}>
                <Link href={`/inventory/${family.slug}`} className="familyCard">
                  <span className={`familyImage ${family.slug}`}>
                    <img src={productImage(family.slug)} alt="" width={440} height={282} />
                  </span>
                  <span className="familyCardText"><strong>{family.name}</strong><span>{family.category}</span></span>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/refurbished" className="familyCard">
                <span className="familyImage refurbished"><img src={productImage("refurbished")} alt="" width={440} height={282} /></span>
                <span className="familyCardText"><strong>Refurbished Macs</strong><span>Apple Certified</span></span>
              </Link>
            </li>
          </ul>
        </section>

        <PickupInventory initialCatalog={catalog} />
        <section className="guideSection" aria-labelledby="guide-heading">
          <div className="sectionHeading">
            <div><h2 id="guide-heading">Stock &amp; buying guides</h2><p>How to read pickup results, compare refurbished Macs, and watch for restocks.</p></div>
            <Link href="/guides" className="sectionLink">All guides</Link>
          </div>
          <GuideCards />
        </section>
      </main>
    </>
  );
}

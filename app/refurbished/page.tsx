import { RefurbishedInventory } from "@/components/refurbished-inventory";
import { SiteHeader } from "@/components/site-chrome";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "Apple Certified Refurbished Mac Stock",
  "Track Apple Certified Refurbished Macs and displays available to ship in the U.S. Filter by model, release year, memory, storage, and finish.",
  "/refurbished",
);

export default function RefurbishedPage() {
  return (
    <>
      <SiteHeader section="refurbished" />
      <main id="main-content" className="container innerPage">
        <section className="familyHero">
          <div>
            <p className="eyebrow">Apple Certified Refurbished</p>
            <h1>Refurbished Mac stock</h1>
            <p>Compare Macs and displays currently listed in Apple’s U.S. refurbished store. Filter by model, release year, memory, storage, or finish.</p>
          </div>
          <div className="familyImage refurbished"><img src="/products/refurbished.webp" width={480} height={446} alt="Apple MacBook Pro" /></div>
        </section>
        <RefurbishedInventory />
      </main>
    </>
  );
}

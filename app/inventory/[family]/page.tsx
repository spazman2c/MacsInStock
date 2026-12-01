import { notFound } from "next/navigation";
import Link from "next/link";
import { PickupInventory } from "@/components/pickup-inventory";
import { JsonLd, SiteHeader } from "@/components/site-chrome";
import { getInventoryCatalog } from "@/lib/apple";
import { productFamilies, productImage } from "@/lib/catalog";
import { pageMetadata, siteUrl } from "@/lib/site";

type Props = { params: Promise<{ family: string }> };

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return productFamilies.map(({ slug }) => ({ family: slug }));
}

export async function generateMetadata({ params }: Props) {
  const { family } = await params;
  const product = productFamilies.find(({ slug }) => slug === family);
  if (!product) notFound();
  return pageMetadata(`${product.name} Stock & Apple Store Pickup`, product.description, `/inventory/${product.slug}`);
}

export default async function FamilyPage({ params }: Props) {
  const { family } = await params;
  const product = productFamilies.find(({ slug }) => slug === family);
  if (!product) notFound();
  const catalog = await getInventoryCatalog(product.name).catch(() => null);

  return (
    <>
      <SiteHeader section="inventory" />
      <main id="main-content" className="container innerPage">
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Inventory", item: siteUrl.href },
            { "@type": "ListItem", position: 2, name: product.name, item: new URL(`/inventory/${product.slug}`, siteUrl).href },
          ],
        }} />
        <nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/">Inventory</Link><span aria-current="page">{product.name}</span></nav>
        <section className="familyHero">
          <div>
            <p className="eyebrow">{product.category} inventory</p>
            <h1>{product.name} stock</h1>
            <p>{product.description}</p>
          </div>
          <div className={`familyImage ${product.slug}`}><img src={productImage(product.slug)} width={440} height={282} alt={product.name} /></div>
        </section>
        <PickupInventory key={product.slug} initialCatalog={catalog} family={product.name} />
        <section className="familyNotes">
          <h2>Checking {product.name} availability</h2>
          <p>{product.stockNote}</p>
          <Link className="sectionLink" href="/guides/check-apple-store-pickup">How Apple Store pickup works</Link>
        </section>
      </main>
    </>
  );
}

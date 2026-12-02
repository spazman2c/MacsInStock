import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideCards } from "@/components/guide-cards";
import { GuideInventoryLink } from "@/components/guide-inventory-link";
import { JsonLd, SiteHeader } from "@/components/site-chrome";
import { guides } from "@/lib/guides";
import { pageMetadata, siteName, siteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const guide = guides.find((article) => article.slug === slug);
  if (!guide) notFound();
  const metadata = pageMetadata(guide.title, guide.description, `/guides/${slug}`);
  return { ...metadata, openGraph: { ...metadata.openGraph, type: "article", publishedTime: guide.date } };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = guides.find((article) => article.slug === slug);
  if (!guide) notFound();

  const url = new URL(`/guides/${slug}`, siteUrl).href;
  return (
    <>
      <SiteHeader section="guides" />
      <main id="main-content" className="container innerPage">
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.title,
          description: guide.description,
          datePublished: guide.date,
          image: new URL("/opengraph-image", siteUrl).href,
          mainEntityOfPage: url,
          author: { "@type": "Organization", name: siteName, url: siteUrl.href },
          publisher: { "@type": "Organization", name: siteName },
        }} />
        <article className="guideArticle">
          <nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/guides">Guides</Link><span aria-current="page">{guide.topic}</span></nav>
          <header className="articleHeader">
            <h1>{guide.title}</h1>
            <p>{guide.description}</p>
            <time dateTime={guide.date}>{new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(guide.date))}</time>
          </header>
          {guide.sections.map((section) => (
            <section key={section.heading} className="articleSection">
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.link ? <Link className="sectionLink" href={section.link.href}>{section.link.label}</Link> : null}
            </section>
          ))}
          <GuideInventoryLink href={guide.inventory.href} label={guide.inventory.label} guide={guide.slug} />
        </article>
        <section className="guideSection">
          <div className="sectionHeading"><h2>More guides</h2></div>
          <GuideCards articles={guides.filter((article) => article.slug !== slug)} />
        </section>
      </main>
    </>
  );
}

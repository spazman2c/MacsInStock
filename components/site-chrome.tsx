import { Activity, MapPin } from "lucide-react";
import Link from "next/link";

type Section = "inventory" | "refurbished" | "guides";

const navigation = [
  { key: "inventory", href: "/", label: "Inventory" },
  { key: "refurbished", href: "/refurbished", label: "Refurbished" },
  { key: "guides", href: "/guides", label: "Guides" },
] as const;

function Brand() {
  return (
    <Link href="/" className="siteBrand" aria-label="Macs In Stock home">
      <span className="brandMark"><Activity aria-hidden="true" /></span>
      <span>Macs In Stock</span>
    </Link>
  );
}

export function SiteHeader({ section }: { section: Section }) {
  return (
    <header className="siteHeader">
      <a className="skipLink" href="#main-content">Skip to content</a>
      <div className="container headerInner">
        <Brand />
        <nav className="siteNav" aria-label="Main navigation">
          {navigation.map(({ key, href, label }) => (
            <Link key={key} href={href} aria-current={section === key ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <span className="siteRegion"><MapPin size={15} aria-hidden="true" /> United States</span>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="siteFooter">
      <div className="container footerInner">
        <div>
          <Brand />
          <p>Independent inventory tracker for the U.S. Apple Store.</p>
        </div>
        <nav aria-label="Footer navigation">
          {navigation.map(({ key, href, label }) => <Link key={key} href={href}>{label}</Link>)}
          <a href="https://github.com/spazman2c/MacsInStock">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify(data).replace(/</g, "\\u003c"),
  }} />;
}

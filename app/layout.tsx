import type { Metadata } from "next";
import Script from "next/script";
import { SiteAnalytics } from "@/components/site-analytics";
import { SiteFooter } from "@/components/site-chrome";
import { siteName, siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: siteName, template: `%s | ${siteName}` },
  applicationName: siteName,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Script async src="https://www.googletagmanager.com/gtag/js?id=G-0JL5PB9J41" strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-0JL5PB9J41');
          `}
        </Script>
        {children}
        <SiteFooter />
        <SiteAnalytics />
      </body>
    </html>
  );
}

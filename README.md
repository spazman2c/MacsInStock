# Macs In Stock

A Next.js inventory browser for the U.S. Apple Store. It covers new MacBook Pro, MacBook Pro with PROLED XDR, Mac mini, Mac Studio, and iPhone Duo configurations, plus the Macs and displays in Apple’s refurbished catalog.

## Run locally

```bash
npm ci
npm run dev
```

## Inventory behavior

- The home page and product family pages render the public catalog before a ZIP lookup. The catalog refreshes hourly, and an individual Apple product feed failure leaves the other families available.
- Pickup quotes come from Apple after entering a U.S. ZIP code. Requests are batched by hardware part number. Carrier purchase options for the same iPhone share a hardware quote.
- Custom builds appear in the catalog as **Custom order**. Apple shows fulfillment options when you configure the product. **Pickup unknown** indicates that Apple did not return a usable quote.
- Saving a ZIP enables one-minute checks on the open pickup page. The refurbished page checks every minute while open. Stock alerts use the row’s bell and play in the browser.
- The optional **Last stocked** column is available from the Columns menu. It records successful observations on this device, keyed by part number and ZIP for pickup and by listing for refurbished products. Clearing local storage clears the observations.

## Production

```bash
npm run build
npm start
```

The app needs a Next.js host with server routes for Apple catalog and stock requests. The production canonical origin is set in `lib/site.ts`. Product family and guide URLs automatically appear in `/sitemap.xml`. Edit guide content in `lib/guides.ts`.

## Vercel Web Analytics

Enable Web Analytics in the Vercel project before deploying. Pageviews are collected automatically. On plans that support custom events, Analytics → Events shows `Pickup Check`, `Pickup Auto-Refresh Enabled`, `Stock Alert Enabled`, `Refurbished Refresh`, `Apple Product Click`, and `Guide Inventory Click` after visitors use those features. Event properties include only product families, inventory types, guide slugs, or lookup outcomes. Scheduled checks and initial catalog loads do not emit custom events.

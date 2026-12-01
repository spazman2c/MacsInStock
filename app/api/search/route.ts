import { NextResponse } from "next/server";
import { getCurrentMacCatalog, getPickupAvailability, type StoreAvailability } from "@/lib/apple";
import { normalizeZip, productFamilies } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const zip = normalizeZip(searchParams.get("zip") ?? "");
  if (!zip) return NextResponse.json({ error: "Enter a valid US ZIP code." }, { status: 400 });

  const slug = searchParams.get("family");
  const family = productFamilies.find((product) => product.slug === slug);
  if (slug && !family) return NextResponse.json({ error: "Unknown product family." }, { status: 404 });

  try {
    const { models, filterOptions, missingFamilies } = await getCurrentMacCatalog(family?.name);
    const checkableParts = [...new Set(models.flatMap((model) => model.partNumber ?? []))];
    const { results, locationError, incomplete } = await getPickupAvailability(zip, checkableParts);
    const storesByPart = new Map<string, StoreAvailability[]>();
    for (const store of results) {
      const stores = storesByPart.get(store.partNumber) ?? [];
      stores.push(store);
      storesByPart.set(store.partNumber, stores);
    }

    return NextResponse.json({
      zip,
      checkedAt: new Date().toISOString(),
      filterOptions,
      missingFamilies,
      availabilityError: locationError ?? (incomplete ? "Some Apple Store pickup quotes could not be retrieved. Try checking again." : undefined),
      models: models.map((model) => ({
        ...model,
        stores: model.partNumber ? storesByPart.get(model.partNumber) ?? [] : [],
      })),
    });
  } catch {
    return NextResponse.json({ error: "Apple’s product catalog is temporarily unavailable." }, { status: 502 });
  }
}

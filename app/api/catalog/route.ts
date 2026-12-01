import { NextResponse } from "next/server";
import { getInventoryCatalog } from "@/lib/apple";
import { productFamilies } from "@/lib/catalog";

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("family");
  const family = productFamilies.find((product) => product.slug === slug);
  if (slug && !family) return NextResponse.json({ error: "Unknown product family." }, { status: 404 });

  try {
    const catalog = await getInventoryCatalog(family?.name);
    return NextResponse.json(catalog);
  } catch {
    return NextResponse.json({ error: "Apple’s product catalog is temporarily unavailable." }, { status: 502 });
  }
}

import type { MacFamily } from "./apple";

type ProductFamily = {
  name: MacFamily;
  slug: string;
  category: string;
  description: string;
  stockNote: string;
  applePath: string;
};

export const productFamilies: ProductFamily[] = [
  {
    name: "MacBook Pro",
    slug: "macbook-pro",
    category: "Laptop",
    description: "Compare 14-inch and 16-inch MacBook Pro configurations with Liquid Retina XDR. Filter by chip, unified memory, SSD capacity, finish, and display option.",
    stockNote: "Standard and nano-texture displays can have different pickup results. Check the exact configuration, even when the size and chip match.",
    applePath: "/shop/buy-mac/macbook-pro",
  },
  {
    name: "MacBook Pro PROLED",
    slug: "macbook-pro-proled",
    category: "Laptop",
    description: "Browse MacBook Pro with the PROLED XDR display, including both screen sizes, standard and nano-texture glass, and the chip and storage combinations in the catalog.",
    stockNote: "The PROLED XDR models use a separate Apple Store catalog from the Liquid Retina XDR models. Match the glass, size, and specifications before checking a store.",
    applePath: "/shop/buy-mac/macbook-pro-proled-xdr",
  },
  {
    name: "Mac mini",
    slug: "mac-mini",
    category: "Desktop",
    description: "Compare Apple's compact desktop configurations by chip, unified memory, and SSD capacity. Look up the matching retail part number at Apple Stores near your ZIP code.",
    stockNote: "If you need a memory or storage upgrade, compare the retail configurations first. Apple shows fulfillment details for custom options during configuration.",
    applePath: "/shop/buy-mac/mac-mini",
  },
  {
    name: "Mac Studio",
    slug: "mac-studio",
    category: "Desktop",
    description: "Browse Mac Studio configurations and compare chip tiers, GPU cores, memory, and storage before checking local Apple Store pickup.",
    stockNote: "A pickup result applies to the exact retail configuration. For expanded memory or storage, configure the desktop on Apple to see delivery estimates.",
    applePath: "/shop/buy-mac/mac-studio",
  },
  {
    name: "iPhone Duo",
    slug: "iphone-duo",
    category: "Phone",
    description: "Search iPhone Duo by finish, storage capacity, and carrier purchase option. Use a U.S. ZIP code to find Apple Store quotes for the underlying hardware.",
    stockNote: "Carrier choices can share a hardware part number. A pickup quote reflects device stock. Confirm activation eligibility and purchase terms with Apple.",
    applePath: "/shop/buy-iphone/iphone-duo",
  },
];

export function productImage(slug: string) {
  return `/products/${slug}.webp`;
}

export function normalizeZip(value: string) {
  return value.trim().match(/^(\d{5})(?:[-\s]?\d{4})?$/)?.[1];
}

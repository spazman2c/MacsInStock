export type Guide = {
  slug: string;
  topic: string;
  title: string;
  description: string;
  date: string;
  sections: {
    heading: string;
    paragraphs: string[];
    link?: { href: string; label: string };
  }[];
  inventory: { href: string; label: string };
};

export const guides: Guide[] = [
  {
    slug: "check-apple-store-pickup",
    topic: "Store pickup",
    title: "How to check Apple Store pickup stock",
    description: "Find the exact Mac or iPhone configuration, compare nearby stores, and understand what Apple’s pickup quotes mean before you make the trip.",
    date: "2026-12-01",
    sections: [
      {
        heading: "Find the exact configuration first",
        paragraphs: [
          "Start with the product family, then narrow by chip, memory, storage, finish, or display. Two Macs with the same name can have different part numbers and different pickup availability. If you already have a part number, paste it into the inventory search.",
          "For iPhone Duo, the same hardware can appear with several carrier purchase options. Use the finish and storage to locate the device, then confirm the carrier or activation choice on Apple’s order page.",
        ],
      },
      {
        heading: "Enter the ZIP code where you can pick up",
        paragraphs: [
          "Use a ZIP code near the stores you can actually visit. Pickup today highlights an exact part number with a same-day quote. Pickup later means Apple returned a ship-to-store option. Open the Stores control to see which location returned each quote.",
          "Pickup unknown means Apple supplied no usable quote for the configuration. Custom order means the tracker has no retail part number to check. Apple displays fulfillment options for custom builds during configuration and checkout.",
        ],
      },
      {
        heading: "Wait for Apple’s pickup confirmation",
        paragraphs: [
          "Open the product on Apple, select your store and complete the order there. Availability can change between a lookup and checkout. Wait for Apple’s ready-for-pickup notification before traveling to the store.",
        ],
        link: { href: "https://www.apple.com/shop/help/shipping_delivery", label: "Apple’s shipping and pickup instructions" },
      },
    ],
    inventory: { href: "/#inventory", label: "Check local pickup" },
  },
  {
    slug: "apple-certified-refurbished-mac",
    topic: "Refurbished",
    title: "How to shop Apple Certified Refurbished Macs",
    description: "Compare refurbished Macs by generation, exact specs, and total cost, then verify the current listing directly with Apple.",
    date: "2026-12-01",
    sections: [
      {
        heading: "Compare the whole configuration",
        paragraphs: [
          "Start with the memory and storage you need, then narrow by model and release year. Refurbished listings can span multiple generations, so compare the full chip name and capacity against a new Mac with similar specifications.",
          "Use the exact part number if you want to return to a listing. Check which accessories are included and confirm the physical size, finish, and ports on Apple’s product page.",
        ],
      },
      {
        heading: "Check what Apple includes",
        paragraphs: [
          "Apple describes its Certified Refurbished program as including functional testing and a one-year limited warranty. Review Apple’s current program terms and the specific listing before ordering.",
        ],
        link: { href: "https://www.apple.com/shop/refurbished/about", label: "Apple Certified Refurbished program details" },
      },
      {
        heading: "Confirm shipping and price at checkout",
        paragraphs: [
          "The refurbished inventory tracker follows listings in Apple’s U.S. refurbished store. Open the exact item to verify the current price and the shipping estimate for your address. If a listing disappears, keep the inventory page open with its bell enabled to hear when that listing appears again.",
        ],
      },
    ],
    inventory: { href: "/refurbished", label: "Browse refurbished stock" },
  },
  {
    slug: "apple-restock-alerts-and-history",
    topic: "Stock alerts",
    title: "How restock alerts and stock history work",
    description: "Set up browser sound alerts and understand what the Last stocked column records for new and refurbished Apple products.",
    date: "2026-12-01",
    sections: [
      {
        heading: "Set up a pickup alert",
        paragraphs: [
          "Check pickup for your ZIP, turn on Save ZIP & auto-refresh, and select the bell next to a retail configuration. Leave the page open. The tracker checks the saved ZIP once a minute and plays a sound when it observes a watched product switch to same-day pickup.",
          "Refurbished listings refresh every minute while the page is open. Their bells watch for a listing to disappear and show up again. Keep the browser’s sound enabled so you can hear the alert.",
        ],
      },
      {
        heading: "Read the Last stocked column",
        paragraphs: [
          "Open the Columns menu in either inventory table to show Last stocked. Pickup history is recorded per ZIP and retail part number. Refurbished history is recorded per listing. Each timestamp reflects the most recent successful observation on this browser.",
          "A product can come into stock between checks, so the timestamp is the time of observation. History starts with your checks and stays on this device. A failed check leaves previous observations intact.",
        ],
      },
      {
        heading: "Use the store quote to make a decision",
        paragraphs: [
          "When an alert plays, open the store list and read the current quote for your location. Place the order with Apple and wait for its confirmation before heading to the store.",
        ],
        link: { href: "/guides/check-apple-store-pickup", label: "Read the pickup stock guide" },
      },
    ],
    inventory: { href: "/#inventory", label: "Open the stock tracker" },
  },
];

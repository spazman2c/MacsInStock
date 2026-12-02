"use client";

import { track } from "@vercel/analytics";
import Link from "next/link";

export function GuideInventoryLink({ href, label, guide }: { href: string; label: string; guide: string }) {
  return (
    <Link href={href} className="button" onClick={() => track("Guide Inventory Click", { guide })}>
      {label}
    </Link>
  );
}

import { BellRing, MapPin, PackageCheck } from "lucide-react";
import Link from "next/link";
import { guides, type Guide } from "@/lib/guides";

const topicIcons = { "Store pickup": MapPin, Refurbished: PackageCheck, "Stock alerts": BellRing };

export function GuideCards({ articles = guides, headingLevel = "h3" }: { articles?: Guide[]; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <div className="guideGrid">
      {articles.map((guide) => {
        const Icon = topicIcons[guide.topic as keyof typeof topicIcons] ?? MapPin;
        return (
          <article key={guide.slug}>
            <Link className="guideCard" href={`/guides/${guide.slug}`}>
              <span className="guideIcon"><Icon size={22} aria-hidden="true" /></span>
              <div>
                <span className="eyebrow">{guide.topic}</span>
                <Heading>{guide.title}</Heading>
                <p>{guide.description}</p>
              </div>
            </Link>
          </article>
        );
      })}
    </div>
  );
}

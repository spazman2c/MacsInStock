"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

function stripZipFromEvent(event: BeforeSendEvent) {
  const url = new URL(event.url);
  if (!url.searchParams.has("zip")) return event;
  url.searchParams.delete("zip");
  return { ...event, url: url.href };
}

export function SiteAnalytics() {
  return <Analytics beforeSend={stripZipFromEvent} />;
}

"use client";

import { useSyncExternalStore } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";

const noSubscribe = () => () => {};

/**
 * Loads the official Next.js GA4 component only when the page is served from the production
 * hostname, so visits to a *.vercel.app address of the same deployment are never counted.
 * Server render and prerender: nothing (the tag is added after hydration, as `afterInteractive`).
 */
export default function GoogleAnalyticsOnHost({ gaId, hostname }: { gaId: string; hostname: string }) {
  const onProductionHost = useSyncExternalStore(
    noSubscribe,
    () => window.location.hostname === hostname,
    () => false,
  );
  return onProductionHost ? <GoogleAnalytics gaId={gaId} /> : null;
}

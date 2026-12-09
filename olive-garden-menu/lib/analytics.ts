import { isPublicSiteUrl, siteConfig } from "@/lib/site";

/**
 * Google Analytics 4 switch (owner request 2026-12-09). Analytics runs ONLY when all are true:
 * - NEXT_PUBLIC_GA_MEASUREMENT_ID is a valid GA4 id ("G-..."), set in Vercel Production;
 * - this is the Vercel Production deployment (PRODUCTION_DEPLOYMENT=1, from VERCEL_ENV in next.config.ts);
 * - the site URL is a public https domain (not localhost or *.vercel.app).
 * Local development, local builds and preview deployments therefore never load the tag, even if
 * the variable is set by mistake. In the browser, components/analytics/Analytics.tsx also checks
 * that the page is really served from this host (not a *.vercel.app address of the same build).
 * Rules and consent: docs/PRIVACY_DATA_INVENTORY.md, docs/GOOGLE_ADSENSE_COMPLIANCE_CHECKLIST.md §4.
 */
const GA_ID_PATTERN = /^G-[A-Z0-9]{4,20}$/;

function readMeasurementId(): string | null {
  const id = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "").trim();
  if (!GA_ID_PATTERN.test(id)) return null;
  if (process.env.PRODUCTION_DEPLOYMENT !== "1" || !isPublicSiteUrl(siteConfig.url)) return null;
  return id;
}

/** The GA4 measurement id, or null when analytics must stay off. */
export const gaMeasurementId = readMeasurementId();

/** The only hostname that may send analytics (e.g. "olivegardenmenuprices.us"). */
export const analyticsHostname = gaMeasurementId ? new URL(siteConfig.url).hostname : null;

/**
 * Regions where analytics cookies need consent first (EEA, UK, Switzerland). There is no consent
 * tool yet, so analytics storage stays denied there (Google Consent Mode v2: no GA cookies; Google
 * receives only cookieless signals). Ads are not used, so all ad signals are denied everywhere.
 */
export const CONSENT_REQUIRED_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IS", "IE", "IT", "LV",
  "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "GB", "CH",
] as const;

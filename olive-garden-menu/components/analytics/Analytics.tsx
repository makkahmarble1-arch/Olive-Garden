import { analyticsHostname, CONSENT_REQUIRED_REGIONS, gaMeasurementId } from "@/lib/analytics";
import GoogleAnalyticsOnHost from "./GoogleAnalyticsOnHost";

/**
 * Google Analytics 4, rendered once in app/layout.tsx (the root layout stays mounted during
 * client-side navigation, so the tag loads once per visit: no duplicate tags).
 *
 * Page views: the GA4 "config" command sends the first one; later client-side navigations are
 * counted by GA4 Enhanced Measurement ("page changes based on browser history events"). No manual
 * page_view events are sent, so nothing is counted twice.
 *
 * Consent Mode v2 defaults are set BEFORE the tag loads (this inline script runs while the HTML is
 * parsed; the tag loads after hydration): ads are not used, so ad signals are denied everywhere;
 * analytics storage is denied in the EEA, UK and Switzerland (no consent tool yet) and granted
 * elsewhere. Renders nothing unless lib/analytics.ts enables analytics.
 */
export default function Analytics() {
  if (!gaMeasurementId || !analyticsHostname) return null;
  const denyAds = "ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'";
  const consentDefaults = [
    "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}",
    `gtag('consent','default',{${denyAds},analytics_storage:'denied',region:${JSON.stringify(CONSENT_REQUIRED_REGIONS)}});`,
    `gtag('consent','default',{${denyAds},analytics_storage:'granted'});`,
    "gtag('set','ads_data_redaction',true);",
  ].join("");
  return (
    <>
      <script id="ga-consent-defaults" dangerouslySetInnerHTML={{ __html: consentDefaults }} />
      <GoogleAnalyticsOnHost gaId={gaMeasurementId} hostname={analyticsHostname} />
    </>
  );
}

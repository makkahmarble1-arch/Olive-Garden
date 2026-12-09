# Privacy Data Inventory

**Checked:** 2026-11-14 (Lesson 9.6), from the code and configuration (no secret values were read). **Updated 2026-12-09:** Google Analytics 4 added (owner request).

This file is the source for `/privacy-policy`. **Update this file and the policy before changing any data practice**, for example before adding ads, analytics, new cookies, a newsletter, or new providers.

## 1. Data the website processes

| Data | When | Where / who | Stored? | Retention | Source in code |
|---|---|---|---|---|---|
| Random visitor id (128-bit, signed) | First rating submitted | Cookie `og_rv` in the visitor's browser | Browser only; the raw id is never stored server-side | Up to 400 days (`VISITOR_COOKIE_MAX_AGE`) | `lib/rating-visitor.ts`, `app/api/ratings/vote/route.ts` |
| Visitor hash = HMAC-SHA256(`RATING_HASH_SECRET`, id) | Each rating | Supabase `ratings_private.votes.visitor_hash` | Yes | No fixed expiration (owner decision 2026-11-14); manual deletion on request or for moderation (§5) | same + `supabase/migrations/001_create_ratings.sql` |
| Rating value 1-5, product id, rating key | Each rating | Supabase `votes` | Yes | as above | same |
| Rating timestamps `created_at`, `updated_at` | Each rating / change | Supabase `votes` | Yes | as above | migration |
| Per-dish totals (count, sum) | Trigger on votes | Supabase `summaries`; public as average + count only | Yes | as above | migration |
| Rate-limit counters: `v:<visitor hash>` and `n:<HMAC(IP + UTC date)>`, hourly windows | Each rating write | Supabase `rate_limits` | Yes (no raw IP) | Rows older than 2 days are deleted inside `submit_rating` (only when ratings are submitted) | migration line ~254 |
| Client IP (rating) | Each rating write | Server memory only, to compute the daily network hash; on Vercel taken from platform headers | No | Request lifetime | `trustedClientIp()` |
| Contact name, email, subject, message, submission time | Contact form sent | Server → Resend → mailbox (Hostinger, per the domain's MX records) | Not in any website database; yes in Resend's records and the mailbox | Mailbox: up to 12 months, manual monthly deletion (§5); Resend: per Resend's policy (**not verified**) | `app/api/contact/route.ts`, `lib/contact-email.ts` |
| Client IP (contact rate limit) | Contact form sent | Server memory map | No | Up to 10 minutes per instance | `app/api/contact/route.ts` |
| Request data (IP, user agent, URL, referrer, time) | Every request | Vercel (hosting, after deployment) | Vercel logs | Per Vercel's policy (**not verified**) | Platform |
| Analytics usage data: page URL and title, referrer, approximate location (from IP, Google does not store the IP), device, browser, OS, screen, language, Enhanced Measurement events (page views incl. client-side navigation, scrolls, outbound clicks, file downloads, form start/submit without field contents) | Every page view on the production domain | Google Analytics 4 (`NEXT_PUBLIC_GA_MEASUREMENT_ID`, Vercel Production only) | Yes, in Google Analytics | Event/user-level data: **2 months** (GA4 admin setting, must be set by the owner); aggregated reports longer | `lib/analytics.ts`, `components/analytics/` |
| Server error logs | Errors only | Vercel logs | Status codes and provider error names only; never message content, names, or emails | Per Vercel | `console.error` calls |

**Not collected:** accounts, passwords, payments, precise location, advertising identifiers (Google signals and ad personalization off; ad consent signals denied), newsletter sign-ups, user-generated text (other than contact messages), age.

## 2. Cookies and similar technologies

| Name | Party | Purpose | Category | Attributes | Duration |
|---|---|---|---|---|---|
| `og_rv` | First-party | One rating per browser per dish; lets the visitor change their rating | Functional (set only after a rating is submitted) | HttpOnly, Secure, SameSite=Strict, Path=/ | 400 days |
| `_ga` | First-party domain, set by Google Analytics script | Distinguishes browsers (client id) | Analytics. **Not set in EEA/UK/CH** (Consent Mode `analytics_storage` denied there) | Set by gtag.js | 2 years |
| `_ga_<container-id>` | as above | Session state | Analytics, same regional rule | Set by gtag.js | 2 years |

- **No** other cookies from our own code, no `localStorage`, `sessionStorage`, or IndexedDB (searched the code: 0 uses).
- **One** third-party script: Google Analytics 4 (`gtag.js` from googletagmanager.com), production domain only. Fonts are self-hosted by `next/font` at build time, images are served from our own domain, and there are no ads or tag manager.
- **Consent Mode v2 defaults** (`components/analytics/Analytics.tsx`, before the tag loads): `ad_storage`, `ad_user_data`, `ad_personalization` denied everywhere; `analytics_storage` denied in EEA/UK/CH and granted elsewhere; `ads_data_redaction` on. There is **no consent tool (CMP)** yet, so EEA/UK/CH visitors can never grant analytics storage; Google receives only cookieless pings from them.
- The browser HTTP cache (static files, `/api/ratings` for up to 60 s at the CDN) is not personal data.

## 3. Service providers

| Provider | Status | Role | Data | Region | Policy |
|---|---|---|---|---|---|
| Vercel | **Planned host** (not deployed yet) | Hosting, CDN, logs | Request data | Global edge; region of functions **to verify** | https://vercel.com/legal/privacy-policy |
| Supabase | **Active** | Ratings database | §1 rating rows | **United States** (owner-confirmed 2026-11-14) | https://supabase.com/privacy |
| Resend | **Active** (local test done) | Contact email delivery | Contact fields + time | **To verify** | https://resend.com/legal/privacy-policy |
| Hostinger | **Active** (MX records) | Mailbox for `contact@` | Received emails | **To verify** | https://www.hostinger.com/legal/privacy-policy |
| Google AdSense | **Planned, not installed** | Advertising | Cookies, device and IP data (via Google) | — | https://policies.google.com/technologies/partner-sites |
| Google Analytics 4 | **Installed 2026-12-09** (active once `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set in Vercel Production) | Website statistics | §1 analytics usage data | Google (global) | https://policies.google.com/privacy |
| Microsoft Clarity | **Planned, not installed** | Session replay | Usage data | — | before activation |

## 4. Open questions (owner decisions)

1. ~~Contact email retention~~: decided (12 months, §5).
2. ~~Ratings retention~~: decided (no fixed expiration, §5).
3. Verify the Resend and Hostinger data regions, and the Vercel function region after deployment.
4. Consent tool (CMP) for EEA/UK/CH: still open. GA4 runs with Consent Mode defaults (no analytics cookies there) until a CMP exists; the same CMP is needed before AdSense (see `GOOGLE_ADSENSE_COMPLIANCE_CHECKLIST.md`). US state privacy laws: part of the legal review (item 5).
5. A formal legal review of the policy text before launch (owner recommendation 2026-11-14; we did not claim compliance with any specific law).
6. GA4 admin settings the Privacy Policy relies on (owner, before activation): data retention 2 months, Google signals off, ad personalization off, Enhanced Measurement on with "page changes based on browser history events".

## 5. Owner retention decisions (2026-11-14) and the actual processes

| Data | Decision | Process | Implemented? |
|---|---|---|---|
| Contact emails (mailbox) | Keep up to **12 months** under normal circumstances. Keep longer only for an open inquiry or a legal obligation | **Manual.** Once a month, the owner opens the mailbox (Hostinger webmail for `contact@olivegardenmenuprices.us`): (1) mark messages for open inquiries or legal holds with a label/folder such as "Keep"; (2) delete all other contact-form messages and replies older than 12 months; (3) empty Trash/Deleted. Optional: a mailbox rule that files contact-form emails (subject starts with `[Olive Garden Menu Prices]`) into one folder | **Defined, not automated.** It works only if the owner does the monthly review: set a recurring calendar reminder. The first messages turn 12 months old in **November 2027** (the first message was received 2026-11-14) |
| Contact emails (Resend records) | Not under our control | Kept according to Resend's policy and plan. Do not promise deletion there | Provider-controlled (**retention period not verified**) |
| Ratings (Supabase) | **No fixed expiration**. Delete on a legitimate request; remove for moderation | **Manual, tools exist.** Deletion request: (1) the visitor copies the `og_rv` cookie value from their browser (DevTools → Application → Cookies); (2) the owner runs `npm run rating:visitor-hash -- "<value>"` locally (offline; checks the signature and prints the 64-hex hash); (3) in the Supabase SQL Editor, list and then delete that visitor's rows: `select id, product_id, rating, created_at from ratings_private.votes where visitor_hash = '<hash>';` then `delete from ratings_private.votes where visitor_hash = '<hash>';` The summary trigger corrects the totals. Moderation (spam or abuse): identify rows by product and time pattern, check them with `select`, delete with the same kind of filtered `delete`, then check the totals (`RATING_SYSTEM.md` §9.3) | **Tools and SQL exist; no request handled yet.** No automatic deletion. A visitor without the cookie cannot be matched (the Privacy Policy says so) |
| Rate-limit counters | About 2 days | Automatic inside `submit_rating` (deletes rows older than 2 days when ratings are submitted) | **Implemented** (runs only when ratings arrive) |
| `og_rv` cookie | 400 days | Browser expiry | **Implemented** |


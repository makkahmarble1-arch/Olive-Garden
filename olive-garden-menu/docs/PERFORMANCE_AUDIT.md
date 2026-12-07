# Performance Audit (homepage)

**Date:** 2026-11-13 (Lesson 7.5).
**Method:** local production build (`next build` + `next start`) on the owner's Windows PC. Tools:

- Lighthouse 12.8.2 in headless Edge (run from a temporary folder, not a project dependency)
- Chrome DevTools Protocol scripts: interaction timing with the Event Timing API and 4× CPU throttling, DOM counts, layout checks

These are **lab results** on one machine. They are not field data, and they do **not** prove that Core Web Vitals pass for real visitors. Field data (CrUX / Search Console) exists only after launch with real traffic.

## 1. Results

Lighthouse mobile uses a simulated mid-range phone, slow 4G, and 4× CPU throttling. Mobile results varied a lot between runs on this PC, so ranges are shown.

| Metric (target) | Before Lesson 7.5 | After Lesson 7.5 |
|---|---|---|
| Mobile performance score | 56 | 59–68 (5 runs) |
| Mobile FCP | 2.8 s | 1.6–2.1 s |
| Mobile LCP (≤ 2.5 s) | 4.0 s | 2.6–3.7 s (lab, **not met**) |
| Mobile TBT (lab proxy for responsiveness) | 1.56 s | 1.8–5.5 s (very noisy on this PC) |
| CLS (≤ 0.1) | 0 | 0 |
| Desktop performance score | 85 | 84–86 |
| Desktop LCP | 0.7 s | 0.7 s |
| Desktop TBT | 350 ms | 310–360 ms |
| Accessibility / Best practices | 100 / 100 | 100 / 100 |
| SEO (Lighthouse) | 69 | 69, only because indexing is intentionally off ("Page is blocked from indexing") |
| DOM elements | 11,069 | 7,431 |
| Homepage HTML (raw / gzip) | 2.51 MB / 133 KB | 1.80 MB / 124 KB |
| Server response (TTFB) | about 0.03–0.05 s | about 0.03–0.05 s (static page) |

**Interaction latency** (INP proxy). Measured on a 390 px phone emulation with 4× CPU throttling, using the Event Timing API (events of 16 ms or more):

| Interaction | Before | After |
|---|---|---|
| Typing in menu search | up to 360 ms per key | < 16 ms per key (none recorded) |
| Clearing the search | 1,088 ms | < 16 ms |
| Category chip tap | 56–128 ms | 56 ms |
| Size selector (keyboard) | 376 ms | 368 ms (214 ms of it waiting for a busy main thread, 44 ms handler) |
| Star rating arrow keys | up to 416 ms | 128–288 ms (mostly input delay while the page is busy) |

INP target (≤ 200 ms) is met for search and navigation in this lab setup. Selector and star key presses can still exceed 200 ms on a throttled phone when they happen while the page is busy (images loading or rendering).

## 2. Optimizations made

1. **Rating stars drawn with CSS** (`og-star`, `og-star-btn` in `app/globals.css`).
   - Before, each star was a button plus a span, an svg, and a path (about 1,200 stars on the page). Now it is one element per star.
   - The DOM dropped from 11,069 to 7,431 elements, and HTML from 2.16 MB to 1.80 MB.
   - The look is unchanged: 18 px gold stars, outline or full or partial fill, a 24 × 44 px touch area, and a visible focus ring. They also stay visible in Windows high-contrast mode.
2. **Shorter star markup** (Lesson 7.4.6): the long utility class lists became two CSS classes (2.51 MB → 2.16 MB HTML).
3. **Menu search off the keystroke.** The text field updates immediately. Filtering, which re-lays out the whole page, now runs in a separate task: 150 ms after the last key while typing, or at once on Clear/Escape. The status text always shows a count that matches its own query.
4. **Browser cache fix for ratings** (Lesson 7.4.6): `fetch("/api/ratings", { cache: "no-cache" })`.
5. **Metadata and preload:** the hero image keeps `preload` (LCP element; Lighthouse "LCP request discovery": priority hinted, discoverable, eager). There is one social image and no extra requests.

Checked and already fine (no change needed):

- **Server Components:** all menu content is server-rendered. Client components are only CategoryNav, MenuSearch, OptionPicker, RatingSummary, and BackToTop (about 26 KB of our own client code).
- **Data:** no raw research data reaches the browser; `research/` is never imported by pages.
- **Fonts:** Geist and Fraunces via `next/font` (self-hosted, preloaded, 29 + 36 KB woff2).
- **Images:** next/image with WebP, `srcSet`/`sizes`, lazy loading below the fold, and reserved dimensions.
- **Ratings:** one batched `/api/ratings` request per page (server cache about 1 minute, about 0.01–0.04 s). A database failure never blocks the menu (tested in Lesson 7.4.6).
- **Production caching:**
  - Homepage and category pages: static, revalidate 1 day.
  - `/api/ratings`: `s-maxage=60, stale-while-revalidate`.
  - Vote API: `no-store`.

## 3. Why mobile lab scores stay limited (decision for the owner)

The approved architecture puts **all 231 menu items** (plus 6 popular cards, the Create Your Own Pasta table, 7 supporting sections, and 237 interactive rating rows) on one server-rendered page. On a throttled phone, the remaining time is spent on:

- parsing about 1.8 MB of HTML, including about 750 KB of React Server Component data (needed for hydration)
- styling and laying out about 7,400 elements
- hydrating that tree

None of this can be removed without changing what the page contains or how its interactive parts work.

Options (not implemented; each needs owner approval):

| Option | Effect | Trade-off |
|---|---|---|
| A. Keep as is | Content-complete homepage; desktop is fast; mobile lab LCP about 3 s | Mobile lab scores in the 60s |
| B. One page-level rating controller instead of 237 small React rating components (same look; stars rendered as plain HTML, one click handler) | Less hydration work and fewer re-renders | Larger rewrite of the rating UI; needs full re-testing |
| C. `content-visibility: auto` on the category sections (CSS only) | The browser skips layout/paint for off-screen sections | Jump links and the scroll position can land slightly wrong until a section has been seen; needs careful testing |
| D. Show the first items per category with "Show all" (rest still in the HTML) | Less initial layout | Changes the approved "every item visible" homepage |

**Owner decision (2026-11-13): option A.** Keep the current architecture for launch. After launch, measure real users (Vercel Speed Insights free tier, or Search Console Core Web Vitals) before reconsidering B or C.

## 4. How to re-measure

1. `npm run build` and then `npx next start -p 3200`.
2. Lighthouse in Chrome DevTools: Mobile, Performance, Incognito, run 3 times and compare the median.
3. After launch, use PageSpeed Insights on the live URL: its "field data" section is the real Core Web Vitals.

## Lesson 8.6.1 update (2026-11-14)

`content-visibility: auto` on the homepage menu sections was tested:
- Benefit: search clear about 10x faster; Lighthouse TBT about halved; LCP unchanged.
- Rejected, because it broke anchor jumps (headings off-screen, CLS 0.775 on a cold `/#kids-meal` load) and hid off-screen headings from the accessibility tree.

**Option A stays.** Full results: `docs/testing/PERFORMANCE_TEST_REPORT.md` section 6.

## Performance audit 2026-12-05 (site-wide)

**Method:** local production build (`next build` + `next start -p 3200`), headless Edge. Lighthouse 12.8.2 (3 runs, median) and Playwright scripts (mobile = 390 px, 4x CPU, 40 ms RTT, 9 Mbps; desktop unthrottled), all run from a temporary folder (no project dependency). Lab results on one Windows PC with other apps running, so single runs are noisy; they are not field data. No vote reached Supabase: every vote test answered `/api/ratings/vote` inside the test browser.

### Root causes found

1. **Item pages (`/menu/[slug]`):** a page-level `<Suspense>` made React put the finished page after a small fallback and swap it in with a script. The footer first appeared on screen and then jumped down (CLS 0.174 on phones, every run), and the hero photo painted late.
2. **Homepage:** 2.55 MB HTML, 1.12 MB of it React data; 448 KB of that was the same long class lists repeated on 237 cards. A CPU profile showed most homepage time is browser parse/style/layout (6.3 s of 8.9 s on a throttled phone), not JavaScript.
3. **Header search:** typo-tolerant ranking compared every query word with every word of every entry on each keystroke (up to 200 ms per key on a throttled phone); the index loaded only on focus.
4. **Ratings:** the UI already shows "Saving…" at once and only shows confirmed totals. The remaining time is the database round trip (Supabase read RPC from this PC: median 252 ms, min 235, max 568).
5. JavaScript is not a bottleneck: about 514 KB raw (mostly React/Next.js), the same on every page; the 112 KB polyfill file is `noModule` and not downloaded by modern browsers.

### Changes

- `app/menu/[slug]/page.tsx`: reads `params` directly, like `app/[category]/page.tsx` (no page-level Suspense).
- `app/globals.css` + `MenuItemCard.tsx`, `PriceBlock.tsx`, `RatingSummary.tsx`: short `og-card*`, `og-price*`, `og-kcal`, `og-rating-count` classes that `@apply` exactly the old utilities. Computed-style comparison of every card element (homepage, category, item page; 375 px and 1280 px; hover): 0 differences in 836,160 values.
- `lib/site-search.ts`: same ranking, computed once per distinct word (cached between keystrokes) and an edit distance without a matrix per call. 5,566 test queries give identical results; 12.8 ms → 0.47 ms per keystroke (unthrottled).
- `SiteSearch.tsx`, `MobileNav.tsx`: the search index starts loading when the pointer enters / a finger touches the search box, or on the mobile search button press.

### Results (before → after)

| Measure | Before | After |
|---|---|---|
| Item page CLS, phone (3 runs) | 0.174 | 0.000 |
| Item page LCP, phone (Playwright) | 5.50 s | 1.34 s |
| Item page Lighthouse mobile (LCP) | 88 (3.25 s) | 90 (2.31 s) |
| Homepage HTML raw / gzip | 2.55 MB / 158.5 KB | 2.01 MB / 149.3 KB |
| Homepage React data in HTML | 1.12 MB | 0.86 MB |
| Homepage Lighthouse desktop (TBT) | 71 (866 ms) | 84 (373 ms) |
| Homepage Lighthouse mobile (TBT) | 62 (3.10 s) | 61 (2.38 s), runs 53–63 |
| Homepage DOMContentLoaded, phone (Playwright) | 18.4 s | 6.8 s |
| Category Lighthouse mobile / desktop | 80 / 100 | 89 / 100 |
| Header search, slowest key event, phone | 200 ms | 104 ms |
| Rating "Saving…" painted after tap, phone | 121–174 ms | 74–88 ms |

Unchanged: navigation to or from the homepage on a throttled phone (6–10 s) and the homepage menu search's first keystroke (about 1 s) still wait for the homepage's main-thread work. This is the size of the one-page full menu (owner decision: option A). Options B–D in section 3 remain the ways to change it, each with owner approval.

Not measured: real vote write and confirmation time on Supabase (project rule: no test votes on the real database). Measured in round 2 below (owner-approved single vote).

## Performance audit round 2 (2026-12-05 to 2026-12-07)

Owner approvals: Option B (one shared rating controller), region check, one controlled real vote.

**Method:** same tools as above. "R1" = the site after the first audit round, "R2" = after this round. Both builds were measured on the same day under similar load (free RAM 0.3–1.3 GB; Cursor, Chrome and other apps running), and for the noisy interaction metrics R1 and R2 were run **alternately** (4 rounds) or with a dedicated script (3 runs each). Medians unless noted. Lab results on one Windows PC, not field data.

### Changes

- `components/rating/RatingSummary.tsx`: no hooks, state or event handlers any more. It sends the same row (5 star buttons + count) as inner HTML that React does not hydrate. It stays a tiny client component only so the page data carries its 4 props instead of the row HTML a second time (a server-component version was measured at +330 KB homepage HTML and rejected).
- `components/rating/RatingController.tsx` (new, mounted once in `app/layout.tsx`): one `/api/ratings` request per page view (same retry), ratings per rating key, clicks/hover/keyboard/focus through 5 document listeners, a `MutationObserver` for rows added by client navigation, a "Saving…" guard against double votes, the feedback bubble and ONE polite live region. `rating-store.ts` removed.
- `components/rating/rating-markup.ts` (new): row HTML, labels, classes. The screen-reader label moved from a hidden `<span>` into the star group's `aria-label` (same text).
- `app/globals.css`: stars drawn with two gold SVG backgrounds instead of CSS masks, `--fill` is a number (0–1), no `position: relative` on each star (fewer paint layers, cheaper hit testing). Windows high-contrast mode keeps the mask drawing.

### Results R1 → R2

| Measure | R1 | R2 |
|---|---|---|
| Homepage HTML raw / gzip | 2,013,112 B / 149.3 KB | 2,005,039 B / 150.2 KB |
| Homepage DOM elements | 9,731 | 9,258 |
| Lighthouse homepage mobile (runs) | 60 (38/60/64) | 65 (55/65/65) |
| Lighthouse homepage mobile TBT / main-thread work | 3.34 s / 9.7 s | 1.61 s / 5.9 s |
| Lighthouse homepage desktop (TBT) | 81 (421 ms) | 89 (267 ms) |
| Lighthouse category mobile (TBT) | 79 (767 ms) | 91 (338 ms) |
| Lighthouse item page mobile / desktop | 92 / 99 | 90 / 100 (runs overlap: 80–93 vs 87–93) |
| Homepage star tap, phone, `click` event (touch, 3 runs) | 648 ms | 416 ms |
| Homepage star click, phone, `click` event (mouse, 3 runs) | 504 ms | 336 ms |
| Homepage star tap: page's own pointerdown handlers | 64–94 ms | 29–36 ms |
| Homepage star tap, browser hit testing (trace, 4 runs) | 454–524 ms | 153–207 ms |
| Item page "Saving…" painted, phone | 115 ms | 85 ms |
| Header search, slowest key event, phone | 200 ms | 104 ms |
| Homepage menu search, slowest keystroke, phone (3 runs) | 192 ms | 200 ms (same) |
| Homepage menu search, results after last key, phone | 1,209 ms | 1,054 ms |
| Navigation home → category / home → item, phone | 6.9 s / 6.2 s | 4.0 s / 4.4 s |
| Navigation item → home (logo), phone | 10.8 s | 9.9 s |
| Homepage DOMContentLoaded, phone | 5.38 s | 5.33 s (same) |
| Category / item page loads, phone and desktop | — | same within noise |

Not improved / open:

- The benchmark's homepage-card metric (it watches every attribute change in the row) showed R2 slower (event 356 → 816 ms, 4 alternating rounds). Clean measurements without that watcher show R2 faster in 6 of 6 runs (rows above). Likely a test effect, not proven.
- Homepage size and style/layout cost (one-page full menu, about 9,300 elements) still dominate phone timings: homepage load and navigation to the homepage stay 5–10 s on a 4x-throttled phone. Option A remains (owner decision).
- Navigation item → category on a phone: 1.7 s → 2.3 s, within this machine's run-to-run spread (1.4–3.2 s).

Unchanged and checked: SEO output identical (title, meta, canonical, JSON-LD, headings, links, image alts, visible text; only the hidden rating label moved into `aria-label`). Card geometry identical (heights, star and count positions, phone and desktop). Screenshots: 6 of 61 identical; the others differ only at the cut edge of partly filled stars (under one device pixel; checked enlarged); high-contrast screenshots identical. Rating functions (14 checks: text, fill, labels, hover, keyboard, Enter, live region, 3.5 s feedback, shared rating keys, client navigation without a second request, no console errors) and "Ratings unavailable" with one retry: pass. Double votes: 1 request for simultaneous clicks, a second click 100 ms later and 5 quick Enter presses. `npm run test:rating-api` 20/20. TypeScript, lint, production build: pass.

### Region check (2026-12-07)

- Vercel Functions: no region setting in the repo; the live response header `x-vercel-id: sin1::iad1::…` shows the functions run in **iad1** (Washington, D.C., USA); `sin1` is only the edge nearest to the test PC.
- Supabase: the database host resolves to an AWS **us-east-1** IPv6 address (2600:1f18::/33), the same AWS region as iad1.
- Live `/api/ratings` from the test PC (Pakistan): CDN hit 376 ms, cache miss (function) 746 ms, 7 runs each; the difference is mostly the Singapore → Virginia hop that US visitors do not have.
- **Recommendation: no change.** Functions and database are already in the same region, next to the US audience.

### Controlled real vote (owner-approved, 2026-12-07)

- One vote, Chicken Alfredo, 5 stars, fresh browser, local production build, real Supabase.
- Click → server-confirmed "Thanks for rating!": 969 ms; request start → response end 846 ms (from Pakistan via the local server; US visitors on Vercel are closer).
- Result `created`, `5.0 (1)` at once and after a reload, same total for a second fresh visitor. One request sent. All other ratings unchanged.
- Removal: the owner runs the prepared SQL (from `supabase/maintenance/cleanup_test_votes.sql`, `expected_count` 1, filtered by this browser's visitor hash) in the Supabase SQL Editor. Status: **waiting for the owner**.
- A genuine Stuffed Ziti Fritta vote (2 stars) arrived during the audit from another visitor. It is not a test vote (all test votes were answered inside the test browser) and must stay.

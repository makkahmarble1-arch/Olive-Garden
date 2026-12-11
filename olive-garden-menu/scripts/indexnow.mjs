// IndexNow submission after a production deployment (.github/workflows/indexnow.yml).
//
// Reads the LIVE sitemap and submits only URLs that are new, have a changed
// <lastmod>, or were removed since the last successful run. The previous
// sitemap snapshot (url -> lastmod) is kept in STATE_FILE (GitHub Actions
// cache). No snapshot yet, or SUBMIT_ALL=true: every sitemap URL is submitted.
//
// Env: INDEXNOW_KEY (GitHub secret, 32 hex chars, published at /{key}.txt),
// SITE_URL (https domain root), STATE_FILE (path of the snapshot JSON),
// SUBMIT_ALL ("true" to submit everything).
// No dependencies; Node 18+ (global fetch).

import { existsSync, readFileSync, writeFileSync } from "node:fs";

const siteUrl = process.env.SITE_URL;
const key = process.env.INDEXNOW_KEY;
const stateFile = process.env.STATE_FILE || ".indexnow-state.json";
const submitAll = process.env.SUBMIT_ALL === "true";

if (!siteUrl || !key) throw new Error("Missing IndexNow configuration (SITE_URL, INDEXNOW_KEY).");
if (!/^[a-f0-9]{32}$/i.test(key)) throw new Error("Invalid IndexNow key format.");

const site = new URL(siteUrl);
if (site.protocol !== "https:" || site.pathname !== "/") throw new Error("SITE_URL must be the HTTPS domain root.");

// 1. Live sitemap -> Map(url -> lastmod).
const sitemapUrl = new URL("/sitemap.xml", site).toString();
const sitemapResponse = await fetch(sitemapUrl, { cache: "no-store" });
if (!sitemapResponse.ok) throw new Error(`Sitemap request failed: ${sitemapResponse.status}`);
const xml = await sitemapResponse.text();

const current = new Map();
for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
  const loc = block.match(/<loc>\s*([^<]+?)\s*<\/loc>/)?.[1];
  if (!loc) continue;
  const url = loc.replace(/&amp;/g, "&");
  if (new URL(url).host !== site.host) throw new Error(`Sitemap URL on another host: ${url}`);
  current.set(url, block.match(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/)?.[1] ?? "");
}
// An empty sitemap (e.g. indexing switched off) must never wipe the snapshot.
if (current.size === 0) throw new Error("The live sitemap has no URLs; nothing submitted, snapshot kept.");

// 2. Compare with the previous snapshot.
const previous = existsSync(stateFile) ? new Map(Object.entries(JSON.parse(readFileSync(stateFile, "utf8")))) : null;

let urls;
if (submitAll || !previous) {
  urls = [...current.keys()];
  console.log(submitAll ? "SUBMIT_ALL: submitting every sitemap URL." : "No previous snapshot: submitting every sitemap URL.");
} else {
  const changed = [...current].filter(([url, lastmod]) => previous.get(url) !== lastmod).map(([url]) => url);
  // Removed pages are submitted too, so search engines re-crawl them and see the 404.
  const removed = [...previous.keys()].filter((url) => !current.has(url));
  urls = [...changed, ...removed];
  console.log(`New or updated: ${changed.length}, removed: ${removed.length}.`);
}

const saveState = () => writeFileSync(stateFile, JSON.stringify(Object.fromEntries(current), null, 2));

if (urls.length === 0) {
  console.log("No sitemap changes since the last submission.");
  saveState();
  process.exit(0);
}

// 3. The public key file must be live before submitting.
const keyLocation = new URL(`/${key}.txt`, site).toString();
const keyResponse = await fetch(keyLocation, { cache: "no-store" });
if (!keyResponse.ok || (await keyResponse.text()).trim() !== key) {
  throw new Error("IndexNow key file is missing or incorrect on the live site.");
}

// 4. Submit (max 10,000 URLs per request).
for (let i = 0; i < urls.length; i += 10000) {
  const batch = urls.slice(i, i + 10000);
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: site.host, key, keyLocation, urlList: batch }),
  });
  console.log(`IndexNow status: ${response.status} (${batch.length} URLs)`);
  // 200 = OK, 202 = accepted (key validation pending).
  if (response.status !== 200 && response.status !== 202) {
    throw new Error(`IndexNow submission failed: ${response.status} ${await response.text()}`);
  }
}

saveState();
console.log("Submitted URLs:");
for (const url of urls) console.log(`- ${url}`);

#!/usr/bin/env node
/**
 * Generates public/llms.txt (https://llmstxt.org format) from the LIVE site.
 *
 *   node scripts/generate-llms-txt.mjs [siteUrl]
 *   (default siteUrl: https://olivegardenmenuprices.us)
 *
 * - URLs come only from the site's sitemap.xml (published, indexable, canonical pages).
 * - Each page is fetched: pages that are noindex, or whose canonical points
 *   elsewhere, are skipped; titles and descriptions are the page's own.
 * - Menu item pages get a short, price-free description, so the file does not
 *   go stale when prices change.
 * - Every URL must belong to a group below; an unknown URL stops the script,
 *   so new pages are placed on purpose. Re-run after publishing pages.
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const SITE = (process.argv[2] ?? "https://olivegardenmenuprices.us").replace(/\/$/, "");
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "llms.txt");

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
const first = (s, re) => decode((s.match(re) ?? [, ""])[1]).trim();

async function get(url) {
  const res = await fetch(url, { headers: { "user-agent": "llms-txt-generator" } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.text();
}

/* ---------- groups (paths without the domain) ---------- */

const MAIN = {
  "Start here": ["/"],
  "Menu categories": [
    "/appetizers",
    "/soups-salad-and-breadsticks",
    "/classic-entrees",
    "/amazing-alfredos",
    "/create-your-own-pasta",
    "/lighter-portions",
    "/lunch-menu",
    "/family-style-meals",
    "/catering",
    "/kids-meal",
    "/gluten-sensitive",
    "/sides-sauces-and-extras",
    "/desserts",
    "/drink-menu",
    "/non-alcoholic-beverages",
    "/wine-and-beer-to-go",
    "/buy-one-take-one",
  ],
  "Guides and tools": ["/dinner-menu", "/hours", "/thanksgiving-hours", "/christmas-hours", "/gift-cards", "/nutrition-calculator"],
  "About this website": ["/about-us", "/how-we-check-prices", "/editorial-policy", "/contact-us"],
  Optional: ["/privacy-policy", "/terms-and-conditions", "/disclaimer"],
};

/** Menu item pages (/menu/<slug>), grouped by menu section. */
const ITEMS = {
  Appetizers: ["fried-mozzarella", "calamari", "toasted-ravioli", "stuffed-ziti-fritta", "breadsticks", "dipping-sauces-with-breadsticks", "lasagna-fritta", "spinach-artichoke-dip", "meatballs-parmigiana", "shrimp-fritto-misto"],
  "Soups and salad": ["zuppa-toscana", "chicken-and-gnocchi-soup", "pasta-e-fagioli-soup", "minestrone-soup", "famous-house-salad"],
  "Entrées and Alfredo dishes": [
    "chicken-alfredo", "fettuccine-alfredo", "spicy-alfredo-fettuccine", "shrimp-alfredo", "seafood-alfredo", "chicken-tortelloni-alfredo", "steak-gorgonzola-alfredo",
    "tour-of-italy", "lasagna-classico", "chicken-parmigiana", "eggplant-parmigiana", "five-cheese-ziti-al-forno", "spaghetti-and-meatballs", "spaghetti-with-meat-sauce",
    "spaghetti-with-marinara", "cheese-ravioli", "ravioli-carbonara", "shrimp-carbonara", "chicken-and-shrimp-carbonara", "calabrian-steak-and-shrimp-bucatini",
    "chicken-scampi", "shrimp-scampi", "stuffed-chicken-marsala", "grilled-chicken-margherita", "herb-grilled-salmon", "6-oz-sirloin",
  ],
  "Weekday lunch": ["lunch-spaghetti", "chicken-parmigiana-sandwich", "eggplant-parmigiana-sandwich", "italian-grilled-chicken-sandwich", "chicken-alfredo-flatbread", "five-cheese-flatbread", "classic-pepperoni-flatbread"],
  "Gluten-sensitive dishes": ["rotini-pasta-with-marinara", "rotini-pasta-with-meat-sauce", "grilled-chicken-parmigiana"],
  "Kids meals": [
    "kids-pizza", "kids-chicken-fingers", "kids-cheese-ravioli", "kids-macaroni-and-cheese", "kids-alfredo-pasta", "kids-meat-sauce-pasta", "kids-tomato-sauce-pasta",
    "kids-five-cheese-marinara-pasta", "kids-rotini-with-marinara", "kids-rotini-with-meat-sauce", "kids-grilled-chicken-with-rotini",
  ],
  "Sides and sauces": [
    "side-of-grilled-chicken", "side-of-crispy-chicken-fritta", "side-of-meatballs", "italian-sausage", "side-of-broccoli", "side-of-mashed-potatoes",
    "side-of-alfredo-sauce", "side-of-marinara-sauce", "side-of-meat-sauce", "side-of-five-cheese-marinara-sauce",
  ],
  Desserts: ["tiramisu", "black-tie-mousse-cake", "chocolate-lasagna", "strawberry-cream-cake", "sicilian-cheesecake-with-strawberry-topping", "warm-italian-doughnuts", "pumpkin-cookie-butter-cheesecake"],
  "Family-style meals and catering": [
    "family-style-lasagna-bundle", "family-style-chicken-alfredo-bundle", "family-style-chicken-parmigiana-bundle", "family-style-five-cheese-ziti-al-forno-bundle",
    "chicken-parmigiana-combination", "lasagna-combination", "create-your-own-pasta-station",
  ],
  "Non-alcoholic drinks": [
    "classic-lemonade", "raspberry-lemonade", "sweet-pear-limonata", "strawberry-passion-fruit-limonata", "fresh-brewed-sweet-iced-tea", "fresh-brewed-unsweet-iced-tea",
    "mango-passion-fruit-iced-tea", "bellini-peach-raspberry-iced-tea", "half-iced-tea-and-half-lemonade", "cappuccino", "lavazza-espresso", "to-go-fountain-drinks",
    "2-liter-soda", "gallon-iced-teas-and-raspberry-lemonade", "san-pellegrino-sparkling-water", "acqua-panna-spring-water",
  ],
  "Wine and beer to go": [
    "moscato-primo-amore", "sweet-pink-moscato-blend-confetti", "moscato-castello-del-poggio", "sweet-red-roscato-rosso-dolce", "red-blend-porta-vita", "white-zinfandel-sutter-home",
    "riesling-chateau-ste-michelle", "pinot-grigio-cavit", "sauvignon-blanc-starborough", "chardonnay-chateau-ste-michelle", "pinot-noir-meiomi", "merlot-beringer",
    "chianti-classico-rocca-delle-macie", "cabernet-robert-mondavi-private-selection", "budweiser", "bud-light", "coors-light", "michelob-ultra", "miller-lite", "heineken-0-0-non-alcoholic",
  ],
};

/** Price-free descriptions for item pages (prices change; this file should not go stale). */
const ITEM_NOTE = {
  "Wine and beer to go": "To-go price, calories, and who can buy it (21+, where permitted).",
  "Non-alcoholic drinks": "Price, calories, and size details.",
  "Family-style meals and catering": "Price, servings, what is included, and total calories.",
  default: "Price, calories, nutrition, and allergen information.",
};

/* ---------- build ---------- */

const sitemap = await get(`${SITE}/sitemap.xml`);
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
if (urls.length === 0) throw new Error("Empty sitemap: indexing is off or the site URL is wrong.");

const pages = new Map();
for (const url of urls) {
  const html = await get(url);
  const robots = first(html, /<meta name="robots" content="([^"]*)"/);
  const canonical = first(html, /<link rel="canonical" href="([^"]*)"/).replace(/\/$/, "");
  if (/noindex/i.test(robots) || canonical !== url.replace(/\/$/, "")) {
    console.warn(`skip (noindex or not canonical): ${url}`);
    continue;
  }
  const pathName = new URL(url).pathname.replace(/\/$/, "") || "/";
  pages.set(pathName, {
    url,
    title: first(html, /<title>([^<]*)<\/title>/).replace(/\s*\|\s*Olive Garden Menu Prices$/, ""),
    h1: decode(first(html, /<h1[^>]*>([\s\S]*?)<\/h1>/).replace(/<[^>]+>/g, "")),
    description: first(html, /<meta name="description" content="([^"]*)"/),
  });
}

const placed = new Set();
const take = (p) => {
  const page = pages.get(p);
  if (!page) throw new Error(`Grouped path not in the live sitemap (or skipped): ${p}`);
  if (placed.has(p)) throw new Error(`Path placed twice: ${p}`);
  placed.add(p);
  return page;
};

const lines = [
  "# Olive Garden Menu Prices",
  "",
  "> An independent guide to the Olive Garden menu for US diners: menu prices, calories, official nutrition and allergen information, hours, and planning guides. Not affiliated with, endorsed by, or sponsored by Olive Garden or Darden Restaurants, Inc.",
  "",
  "- Prices are online pickup prices verified at one US restaurant; prices vary by location across the USA. Each page shows the month and year its values were last verified.",
  "- Calories, nutrition, and allergens come from Olive Garden's official US nutrition and allergen information. Values marked \"Calc.\" are this site's calculations from official values.",
  "- Restaurant hours are set by each location; holiday pages state only what Olive Garden has published.",
  "",
];

for (const [section, paths] of Object.entries(MAIN)) {
  lines.push(`## ${section}`, "");
  for (const p of paths) {
    const page = take(p);
    lines.push(`- [${page.title}](${page.url}): ${page.description}`);
  }
  lines.push("");
  // Item pages follow the guides as their own sections.
  if (section === "Guides and tools") {
    for (const [group, slugs] of Object.entries(ITEMS)) {
      lines.push(`## Menu items: ${group}`, "");
      for (const slug of slugs) {
        const page = take(`/menu/${slug}`);
        lines.push(`- [${page.h1}](${page.url}): ${ITEM_NOTE[group] ?? ITEM_NOTE.default}`);
      }
      lines.push("");
    }
  }
}

const unplaced = [...pages.keys()].filter((p) => !placed.has(p));
if (unplaced.length) throw new Error(`Live pages without a group (add them above): ${unplaced.join(", ")}`);

writeFileSync(OUT, lines.join("\n").replace(/\n+$/, "\n"), "utf8");
console.log(`Wrote ${OUT}: ${placed.size} pages from ${urls.length} sitemap URLs.`);

/**
 * Lightweight site search (no dependency, no external service): the header
 * downloads a small static index (/api/search-index, titles, descriptions,
 * keywords: no article bodies) on first use and ranks it in the browser with
 * partial-word and typo-tolerant matching. Shared by the API route and the
 * client. docs/DESIGN_SYSTEM.md 4.4.
 */

export type SearchEntry = {
  title: string;
  /** Short text under the title. */
  description: string;
  url: string;
  /** "Menu", "Guide", or "Homepage section". */
  kind: string;
  keywords: string[];
};

type Indexed = SearchEntry & {
  titleWords: string[];
  /** Each distinct word of the entry once, with its best field weight (title 5, keyword 3, description 1). */
  weighted: [word: string, weight: number][];
  titleText: string;
};

export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9$]+/g, " ")
    .trim();
}

const STOP = new Set(["olive", "garden", "the", "and", "of", "a", "an", "to", "for", "with", "at", "in", "on", "menu"]);
const words = (text: string) => normalizeText(text).split(" ").filter(Boolean);

/**
 * Edit distance with transpositions, stopped early above `max`. Same result
 * as the full matrix, but it keeps only the last three rows (no matrix is
 * allocated per call; performance audit 2026-12-05).
 */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row: number[] = [i];
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) value = Math.min(value, prev2[j - 2] + 1);
      row[j] = value;
      rowMin = Math.min(rowMin, value);
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

/** How well one query word matches one indexed word (0 = no match). */
function wordMatch(q: string, w: string): number {
  if (w === q) return 1;
  if (q.length >= 2 && w.startsWith(q)) return 0.9;
  if (q.length >= 3 && w.includes(q)) return 0.6;
  if (q.length >= 4) {
    const allowed = q.length >= 7 ? 2 : 1;
    // Compare with the same-length start of longer words too ("alfred" ~ "alfredo").
    const dist = Math.min(distance(q, w, allowed), w.length > q.length ? distance(q, w.slice(0, q.length), allowed) : allowed + 1);
    if (dist <= allowed) return dist === 1 ? 0.7 : 0.5;
  }
  return 0;
}

export function buildIndex(entries: SearchEntry[]): Indexed[] {
  return entries.map((e) => {
    const titleWords = words(e.title);
    // A word that appears in several fields only needs its highest weight:
    // the best score of a field is wordMatch × weight, and wordMatch is the same.
    const weights = new Map<string, number>();
    const add = (list: string[], weight: number) => {
      for (const w of list) if ((weights.get(w) ?? 0) < weight) weights.set(w, weight);
    };
    add(titleWords, 5);
    add(e.keywords.flatMap(words), 3);
    add(words(e.description), 1);
    return { ...e, titleWords, weighted: [...weights], titleText: normalizeText(e.title) };
  });
}

/**
 * wordMatch results per query word, shared by all entries and kept between
 * keystrokes (performance audit 2026-12-05): typing "chicken alfredo" scores
 * each distinct index word once per query word instead of once per entry and
 * per keystroke. Small and bounded.
 */
const matchCache = new Map<string, Map<string, number>>();
function cachedMatch(term: string, word: string): number {
  let byWord = matchCache.get(term);
  if (!byWord) {
    if (matchCache.size >= 64) matchCache.clear();
    byWord = new Map();
    matchCache.set(term, byWord);
  }
  let score = byWord.get(word);
  if (score === undefined) {
    score = wordMatch(term, word);
    byWord.set(word, score);
  }
  return score;
}

/** Best matches for a query (all meaningful query words must match). */
export function searchIndex(index: Indexed[], query: string, limit = 8): SearchEntry[] {
  const q = normalizeText(query);
  if (!q) return [];
  let terms = q.split(" ").filter((t) => !STOP.has(t));
  if (terms.length === 0) terms = q.split(" ");
  const scored: { entry: Indexed; score: number }[] = [];
  for (const entry of index) {
    let total = 0;
    let all = true;
    for (const term of terms) {
      let best = 0;
      for (const [w, weight] of entry.weighted) {
        const score = cachedMatch(term, w) * weight;
        if (score > best) best = score;
      }
      if (best === 0) {
        all = false;
        break;
      }
      total += best;
    }
    if (!all) continue;
    if (entry.titleText.includes(q)) total += 4;
    // Prefer titles that are mostly the query ("Hours" over "Holiday Hours").
    const core = entry.titleWords.filter((w) => !STOP.has(w));
    if (core.length > 0 && core.every((w) => terms.some((t) => cachedMatch(t, w) >= 0.9))) total += 3;
    total -= core.length * 0.1;
    if (entry.kind === "Menu") total += 0.5;
    scored.push({ entry, score: total });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit)
    .map(({ entry }) => ({ title: entry.title, description: entry.description, url: entry.url, kind: entry.kind, keywords: [] }));
}

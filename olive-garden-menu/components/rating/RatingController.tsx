"use client";

import { useEffect, useRef } from "react";
import { starFillValue } from "./StarRating";
import { BUBBLE_CLASS, NAME_ATTR, ROW_ATTR, ratingLabel } from "./rating-markup";
import { submitVote, VOTING_OPEN } from "@/lib/rating-vote";
import type { RatingsPayload, RatingSummaryData } from "@/lib/rating-types";

/**
 * The ONE rating controller of the page (owner-approved Option B,
 * performance audit 2026-12-05, docs/PERFORMANCE_AUDIT.md). Mounted once in
 * app/layout.tsx. Every rating row (RatingSummary, plain server HTML) is run
 * from here instead of one React component per row (237 on the homepage):
 * - ONE request to /api/ratings per page view, only if the page has rating
 *   rows (one retry after 4 s if it failed). Kept across client navigations.
 * - Ratings per rating key, so products that share a rating (confirmed
 *   aliases) always show the same numbers; a vote updates every such row.
 * - Clicks, hover preview, keyboard (Left/Right/Up/Down/Home/End) and focus
 *   through a few listeners on the document (event delegation).
 * - A vote is shown as saved only when the server confirmed it; a second
 *   click while saving is ignored.
 * Same markup, look, labels, texts and timings as the earlier per-row
 * component (components/rating/RatingSummary.tsx before 2026-12-05).
 */

type Status = "loading" | "ready" | "error";
type Vote = { status: "idle" } | { status: "submitting"; stars: number } | { status: "done"; message: string };
type RowState = { hover: number; focusIndex: number; vote: Vote; timer: number; bubble: HTMLSpanElement | null };

/** Short feedback after a vote. "Saved" only when the server confirmed it. */
const SAVED_MESSAGE = { created: "Thanks for rating!", updated: "Rating updated", unchanged: "Rating already saved" } as const;
const ROW_SELECTOR = `[${ROW_ATTR}]`;
const STAR_SELECTOR = ".og-star-btn";

let status: Status = "loading";
let keys: Record<string, string> = {};
let byKey: Record<string, RatingSummaryData> = {};
let started = false;
const rows = new WeakMap<HTMLElement, RowState>();
let liveRegion: HTMLElement | null = null;

const ratingKeyOf = (productId: string) => keys[productId] ?? productId;

function stateOf(row: HTMLElement): RowState {
  let state = rows.get(row);
  if (!state) {
    state = { hover: 0, focusIndex: 0, vote: { status: "idle" }, timer: 0, bubble: null };
    rows.set(row, state);
  }
  return state;
}

function setAttr(el: Element, name: string, value: string) {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}

/** Brings one row's HTML in line with its state (only changed values are written). */
function paint(row: HTMLElement) {
  const group = row.firstElementChild as HTMLElement | null;
  const count = group?.nextElementSibling as HTMLElement | null;
  if (!group || !count) return;
  const state = stateOf(row);
  const productId = row.getAttribute(ROW_ATTR) ?? "";
  const rating = status === "ready" ? (byKey[ratingKeyOf(productId)] ?? null) : null;
  const average = rating ? rating.average : 0;
  const { vote } = state;
  const submitting = vote.status === "submitting";
  // Golden preview: hovered star while voting is open, chosen star while saving.
  const display = submitting ? vote.stars : VOTING_OPEN && state.hover ? state.hover : average;

  let visibleText: string;
  let description: string;
  if (status === "loading") {
    visibleText = "(0)";
    description = "Rating loading";
  } else if (status === "error") {
    visibleText = "(–)";
    description = "Ratings unavailable";
  } else if (rating) {
    const n = rating.count.toLocaleString("en-US");
    visibleText = `${rating.average.toFixed(1)} (${n})`;
    description = `${rating.average.toFixed(1)} out of 5 stars, ${n} rating${rating.count === 1 ? "" : "s"}`;
  } else {
    visibleText = "(0)";
    description = "Not rated yet, 0 ratings";
  }

  setAttr(group, "aria-label", ratingLabel(row.getAttribute(NAME_ATTR) ?? "", description));
  setAttr(group, "aria-busy", String(submitting));
  group.classList.toggle("opacity-60", submitting);
  const stars = group.children;
  for (let i = 0; i < stars.length; i++) {
    const star = stars[i] as HTMLElement;
    setAttr(star, "tabindex", i === state.focusIndex ? "0" : "-1");
    setAttr(star, "aria-disabled", String(submitting));
    const fill = starFillValue(display - i);
    if (star.style.getPropertyValue("--fill") !== (fill ?? "")) {
      if (fill) star.style.setProperty("--fill", fill);
      else star.style.removeProperty("--fill");
    }
  }
  if (count.textContent !== visibleText) count.textContent = visibleText;
  count.classList.toggle("invisible", status === "loading");

  // Short feedback bubble over the stars (hidden from screen readers; they hear the live region).
  const feedback = submitting ? "Saving…" : vote.status === "done" ? vote.message : null;
  if (feedback) {
    if (!state.bubble || !state.bubble.isConnected) {
      state.bubble = document.createElement("span");
      state.bubble.setAttribute("aria-hidden", "true");
      state.bubble.className = row.getAttribute("data-rating-align") === "start" ? BUBBLE_CLASS.start : BUBBLE_CLASS.center;
      row.appendChild(state.bubble);
    }
    if (state.bubble.textContent !== feedback) state.bubble.textContent = feedback;
  } else if (state.bubble) {
    state.bubble.remove();
    state.bubble = null;
  }
}

function paintAll(ratingKey?: string) {
  document.querySelectorAll<HTMLElement>(ROW_SELECTOR).forEach((row) => {
    if (!ratingKey || ratingKeyOf(row.getAttribute(ROW_ATTR) ?? "") === ratingKey) paint(row);
  });
}

function announce(text: string) {
  if (liveRegion) liveRegion.textContent = text;
}

async function fetchRatings(): Promise<RatingsPayload> {
  // "no-cache": the browser must ask the server every time (the server's own
  // 1-minute cache keeps it fast), so a refresh after voting never shows an
  // older copy from the browser's disk cache.
  const res = await fetch("/api/ratings", { cache: "no-cache" });
  if (!res.ok) throw new Error(String(res.status));
  const payload = (await res.json()) as RatingsPayload;
  if (!payload.available) throw new Error("unavailable");
  return payload;
}

function load() {
  if (started) return;
  started = true;
  fetchRatings()
    .catch(() => new Promise<RatingsPayload>((resolve, reject) => setTimeout(() => fetchRatings().then(resolve, reject), 4000)))
    .then((payload) => {
      keys = payload.keys ?? {};
      byKey = payload.ratings;
      status = "ready";
      paintAll();
    })
    .catch(() => {
      status = "error";
      paintAll();
    });
}

async function choose(row: HTMLElement, stars: number) {
  const state = stateOf(row);
  // Synchronous guard: a second click while the first vote is saved is ignored.
  if (state.vote.status === "submitting" || !VOTING_OPEN) return;
  window.clearTimeout(state.timer);
  state.vote = { status: "submitting", stars };
  paint(row);
  announce("Saving…");
  const result = await submitVote(row.getAttribute(ROW_ATTR) ?? "", stars);
  const message =
    result.status === "saved"
      ? SAVED_MESSAGE[result.result]
      : result.status === "rate_limited"
        ? "Too many ratings. Try later"
        : "Not saved. Please try again";
  state.vote = { status: "done", message };
  if (result.status === "saved") {
    // Updates every row that shares this rating key (all rows if ratings had not loaded yet).
    byKey = { ...byKey, [result.ratingKey]: { average: result.average, count: result.count } };
    const wasReady = status === "ready";
    status = "ready";
    paintAll(wasReady ? result.ratingKey : undefined);
  }
  paint(row);
  announce(message);
  // Hide the short feedback text again after a few seconds.
  state.timer = window.setTimeout(() => {
    state.vote = { status: "idle" };
    paint(row);
    announce("");
  }, 3500);
}

/** The star button and its row for an event target, if it is a rating star. */
function starOf(target: EventTarget | null): { row: HTMLElement; star: HTMLElement; index: number } | null {
  if (!(target instanceof Element)) return null;
  const star = target.closest<HTMLElement>(STAR_SELECTOR);
  const row = star?.closest<HTMLElement>(ROW_SELECTOR);
  if (!star || !row || !star.parentElement) return null;
  return { row, star, index: Array.prototype.indexOf.call(star.parentElement.children, star) };
}

function onClick(event: MouseEvent) {
  const hit = starOf(event.target);
  if (hit) void choose(hit.row, hit.index + 1);
}

function onMouseOver(event: MouseEvent) {
  const hit = starOf(event.target);
  if (!hit) return;
  const state = stateOf(hit.row);
  if (state.hover !== hit.index + 1) {
    state.hover = hit.index + 1;
    paint(hit.row);
  }
}

function onMouseOut(event: MouseEvent) {
  const hit = starOf(event.target);
  if (!hit) return;
  // Like mouseleave on the star group: ignore moves between its own stars.
  const group = hit.star.parentElement;
  if (group && event.relatedTarget instanceof Node && group.contains(event.relatedTarget)) return;
  const state = stateOf(hit.row);
  if (state.hover) {
    state.hover = 0;
    paint(hit.row);
  }
}

function onFocusIn(event: FocusEvent) {
  const hit = starOf(event.target);
  if (!hit) return;
  const state = stateOf(hit.row);
  if (state.focusIndex !== hit.index) {
    state.focusIndex = hit.index;
    paint(hit.row);
  }
}

const MOVES: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
function onKeyDown(event: KeyboardEvent) {
  const hit = starOf(event.target);
  if (!hit) return;
  let next: number;
  if (event.key in MOVES) next = Math.max(0, Math.min(4, hit.index + MOVES[event.key]));
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = 4;
  else return;
  event.preventDefault();
  const state = stateOf(hit.row);
  state.focusIndex = next;
  paint(hit.row);
  (hit.star.parentElement?.children[next] as HTMLElement | undefined)?.focus();
}

/** Paints rows that are new on the page (client navigation, search results...). */
function onMutations(records: MutationRecord[]) {
  for (const record of records) {
    for (const node of record.addedNodes) {
      if (!(node instanceof HTMLElement)) continue;
      const inside = node.closest<HTMLElement>(ROW_SELECTOR);
      const found = inside ? [inside] : node.querySelectorAll<HTMLElement>(ROW_SELECTOR);
      for (const row of found) {
        if (node === rows.get(row)?.bubble) continue;
        load();
        paint(row);
      }
    }
  }
}

export default function RatingController() {
  const region = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    liveRegion = region.current;
    if (document.querySelector(ROW_SELECTOR)) {
      load();
      paintAll();
    }
    const observer = new MutationObserver(onMutations);
    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("click", onClick);
    document.addEventListener("mouseover", onMouseOver);
    document.addEventListener("mouseout", onMouseOut);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      observer.disconnect();
      document.removeEventListener("click", onClick);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseout", onMouseOut);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("keydown", onKeyDown);
      liveRegion = null;
    };
  }, []);

  // One polite status message for the whole page ("Saving…", "Thanks for rating!").
  return <span ref={region} role="status" className="sr-only" />;
}

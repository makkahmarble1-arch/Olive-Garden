import { VOTING_OPEN } from "@/lib/rating-vote";

/**
 * HTML of one rating row (five star buttons + the "(0)" count), shared by
 * the stateless RatingSummary component (first paint) and the page's single
 * RatingController (updates). Performance audit 2026-12-05 (owner-approved
 * Option B, docs/PERFORMANCE_AUDIT.md): the row is plain HTML that
 * React does not hydrate; ONE controller per page fills in the ratings and
 * handles clicks, keys and hover for every row. Same markup, look, labels
 * and keyboard behavior as the earlier per-row React component.
 */

export type RatingAlign = "center" | "start";

/** Data attributes on the row wrapper, read by the controller. */
export const ROW_ATTR = "data-rating-product";
export const NAME_ATTR = "data-rating-name";
export const ALIGN_ATTR = "data-rating-align";

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ESCAPES[c]);
}

/** Accessible name of the star group, e.g. "Rating for Tiramisu: 4.3 out of 5 stars, 12 ratings. Choose 1 to 5 stars to rate." */
export function ratingLabel(itemName: string, description: string): string {
  return `Rating for ${itemName}: ${description}.${VOTING_OPEN ? " Choose 1 to 5 stars to rate." : " Voting opens soon."}`;
}

/** Classes of the row wrapper (cards: centered; tables and item hero: start). */
export function ratingWrapperClass(align: RatingAlign, className: string): string {
  return `relative flex items-center ${
    align === "center"
      ? // Cards: on narrow 2-column phones the numbers sit under the stars, so every card has the same height.
        "flex-col justify-center max-sm:gap-0.5 sm:min-h-6 sm:flex-row sm:gap-x-1.5"
      : "min-h-6 flex-wrap justify-start gap-x-1.5"
  } ${className}`;
}

/** Group classes; "opacity-60" is added by the controller while a vote is saved. */
export const GROUP_CLASS = "flex items-center transition-opacity";
/** Short feedback bubble over the stars ("Thanks for rating!"), created by the controller. */
export const BUBBLE_CLASS = {
  center: "pointer-events-none absolute bottom-full z-10 mb-1 rounded bg-ink px-1.5 py-0.5 text-[0.7rem] leading-4 whitespace-nowrap text-white left-1/2 -translate-x-1/2",
  start: "pointer-events-none absolute bottom-full z-10 mb-1 rounded bg-ink px-1.5 py-0.5 text-[0.7rem] leading-4 whitespace-nowrap text-white left-0",
} as const;

/** Inner HTML of a row in its loading state (what the server sends). */
export function ratingRowHtml(itemName: string): string {
  let stars = "";
  for (let stars1 = 1; stars1 <= 5; stars1++) {
    stars += `<button type="button" tabindex="${stars1 === 1 ? 0 : -1}" aria-label="Rate ${stars1} out of 5 stars" aria-disabled="false" class="og-star-btn"></button>`;
  }
  return (
    `<div role="group" aria-label="${escapeHtml(ratingLabel(itemName, "Rating loading"))}" aria-busy="false" class="${GROUP_CLASS}">${stars}</div>` +
    `<span aria-hidden="true" class="og-rating-count invisible">(0)</span>`
  );
}

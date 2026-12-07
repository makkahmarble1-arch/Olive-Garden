"use client";

import { ALIGN_ATTR, NAME_ATTR, ROW_ATTR, ratingRowHtml, ratingWrapperClass, type RatingAlign } from "./rating-markup";

type RatingSummaryProps = {
  /** Canonical product id (content/menu/products.ts). Shared products show the same rating. */
  productId: string;
  /** Visible item name, used in accessible labels. */
  itemName: string;
  /** Horizontal alignment of the row. Cards: center (default); tables: start. */
  align?: RatingAlign;
  /** Extra classes for the wrapper (spacing). */
  className?: string;
};

/**
 * Always-visible rating row: five individually selectable golden stars,
 * then "(0)" when unrated or "4.3 (12)" with real votes (on phone cards the
 * numbers sit on a second line). Fixed height and reserved text width, so
 * nothing shifts while ratings load. Keyboard: one Tab stop;
 * Left/Right/Home/End move between stars; Enter/Space choose.
 *
 * Owner-approved Option B (performance audit 2026-12-05): a stateless
 * component without hooks or event handlers. The stars are inner HTML that
 * React does not hydrate; one RatingController per page (app/layout.tsx)
 * loads the ratings once and runs every row: votes, hover preview, keyboard,
 * feedback. A vote is shown as saved only when the server confirms it.
 * "use client" only so the page data carries the four props instead of the
 * row's whole HTML a second time (measured: +330 KB homepage HTML otherwise).
 */
export default function RatingSummary({ productId, itemName, align = "center", className = "" }: RatingSummaryProps) {
  return (
    <div
      className={ratingWrapperClass(align, className)}
      {...{ [ROW_ATTR]: productId, [NAME_ATTR]: itemName, [ALIGN_ATTR]: align }}
      // Static, escaped markup from our own data (rating-markup.ts); the controller owns it after load.
      dangerouslySetInnerHTML={{ __html: ratingRowHtml(itemName) }}
    />
  );
}

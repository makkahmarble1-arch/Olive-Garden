import type { GuideHighlightIcon, GuideHighlightTone, GuideHighlights as GuideHighlightsSpec } from "@/lib/types";

/**
 * Colored quick-fact tiles under a guide hero (first use: /gift-cards,
 * 2026-12-11). Each tile shows one verified fact from the guide's fact log:
 * a short value and a label. Tones use the accessible tint/text token pairs
 * from globals.css. Server component, no JavaScript.
 */

const TONES: Record<GuideHighlightTone, { tile: string; icon: string; bar: string }> = {
  olive: { tile: "bg-open-bg", icon: "bg-brand-dark text-white", bar: "bg-brand" },
  gold: { tile: "bg-warning-bg", icon: "bg-warning-text text-white", bar: "bg-gold" },
  red: { tile: "bg-xmas-bg", icon: "bg-xmas-text text-white", bar: "bg-xmas-red" },
  sage: { tile: "bg-card-bg", icon: "bg-hero-deep text-hero-highlight", bar: "bg-hero-cta" },
};

const PATHS: Record<GuideHighlightIcon, string> = {
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4",
  tag: "M3 12V4h8l10 10-8 8zM7.5 7.5h.01",
  store: "M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6",
  cart: "M3 4h2l2.5 11h11L21 7H6.2M9 20h.01M18 20h.01",
  refresh: "M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6zM9 12l2 2 4-4",
  gift: "M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8c-1.5-3-5-3.5-5-1s3.5 1 5 1zM12 8c1.5-3 5-3.5 5-1s-3.5 1-5 1z",
};

export default function GuideHighlights({ spec }: { spec: GuideHighlightsSpec }) {
  return (
    <section aria-labelledby="at-a-glance" className="mt-10">
      <h2 id="at-a-glance" className="font-display text-2xl font-bold text-ink sm:text-3xl">
        {spec.heading}
      </h2>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {spec.items.map((item) => {
          const tone = TONES[item.tone];
          return (
            <li key={item.label} className={`relative overflow-hidden rounded-2xl border border-line p-3.5 shadow-sm sm:p-5 ${tone.tile}`}>
              <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${tone.bar}`} />
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:gap-3">
                <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone.icon}`}>
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d={PATHS[item.icon]} />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="font-display text-base leading-tight font-bold text-ink sm:text-xl">{item.value}</p>
                  <p className="mt-1 text-sm leading-5 text-muted">{item.label}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

import Image from "next/image";
import { formatMonthYear } from "@/lib/format";
import type { GuidePhotoHero } from "@/lib/types";

/**
 * Photo hero of a non-holiday guide (first use: /gift-cards, owner request
 * 2026-12-11). Dark olive panel with the H1, intro, verification chips and a
 * jump link; the owner-supplied image sits beside it on desktop and below the
 * text on phones. Text never sits on the photo, so contrast stays high
 * (white and hero-soft on hero-deep). Server component, no JavaScript.
 */
export default function PhotoHero({
  hero,
  h1,
  intro,
  lastChecked,
  facts = [],
  jumpLabel,
  tableId,
}: {
  hero: GuidePhotoHero;
  h1: string;
  intro: string[];
  lastChecked: string | null;
  facts?: { label: string; value: string }[];
  jumpLabel: string;
  tableId: string;
}) {
  return (
    <header className="relative mt-6 overflow-hidden rounded-3xl bg-hero-deep bg-[linear-gradient(135deg,#1d290a_0%,var(--color-hero-deep)_45%,#3d5216_100%)] text-white shadow-[0_28px_60px_-30px_rgba(20,30,8,0.8)]">
      <div aria-hidden="true" className="h-1.5 bg-[linear-gradient(90deg,var(--color-gold),var(--color-hero-cta),#b8862b,var(--color-gold))]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(30rem_20rem_at_0%_0%,rgba(212,175,55,0.22),transparent_70%),radial-gradient(26rem_18rem_at_100%_100%,rgba(196,217,93,0.18),transparent_70%)]" />
      <OliveSprig className="pointer-events-none absolute -top-4 right-[42%] hidden size-28 rotate-12 text-hero-cta/15 lg:block" />

      <div className="relative grid items-center gap-8 px-5 py-8 sm:px-10 sm:py-12 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:py-14">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-white/10 px-3 py-1 text-sm font-semibold text-hero-highlight">
            <GiftIcon className="size-4" />
            {hero.eyebrow}
          </p>
          <h1 className="mt-4 font-display text-3xl leading-tight font-bold text-balance sm:text-4xl lg:text-[2.6rem]">{h1}</h1>
          {intro.map((paragraph) => (
            <p key={paragraph} className="mt-4 text-base leading-7 text-hero-soft sm:text-lg sm:leading-8">
              {paragraph}
            </p>
          ))}

          <ul aria-label="About this guide" className="mt-7 flex flex-wrap items-center gap-2.5 text-sm leading-6">
            {lastChecked && (
              <li className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5">
                <strong className="font-semibold">Last verified:</strong>{" "}
                <time dateTime={lastChecked}>{formatMonthYear(lastChecked)}</time>
              </li>
            )}
            {facts.map((fact) => (
              <li key={fact.label} className="rounded-2xl border border-white/25 bg-white/10 px-3.5 py-1.5">
                <strong className="font-semibold">{fact.label}:</strong> {fact.value}
              </li>
            ))}
            <li>
              <a
                href={`#${tableId}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-hero-cta px-4 font-semibold text-hero-deep shadow-sm transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
              >
                {jumpLabel}
                <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 5v10M5.5 10.5L10 15l4.5-4.5" />
                </svg>
              </a>
            </li>
          </ul>
        </div>

        <figure className="relative order-first lg:order-none">
          <div className="relative">
          <div aria-hidden="true" className="absolute -inset-2 rotate-2 rounded-[1.5rem] bg-[linear-gradient(135deg,rgba(212,175,55,0.5),rgba(196,217,93,0.25))] sm:-inset-3" />
          <div className="relative overflow-hidden rounded-2xl ring-1 ring-white/20 shadow-[0_24px_48px_-20px_rgba(0,0,0,0.7)]">
            <Image
              src={hero.image.src}
              alt={hero.image.alt}
              width={hero.image.width}
              height={hero.image.height}
              priority
              sizes="(min-width: 1280px) 560px, (min-width: 1024px) 45vw, 100vw"
              className="h-auto w-full"
            />
          </div>
          </div>
          <figcaption className="relative mt-4 text-xs leading-5 text-white/75">{hero.caption}</figcaption>
        </figure>
      </div>
    </header>
  );
}

function GiftIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="8" width="18" height="13" rx="2" />
      <path d="M3 12h18M12 8v13M12 8c-1.5-3-5-3.5-5-1s3.5 1 5 1zM12 8c1.5-3 5-3.5 5-1s-3.5 1-5 1z" />
    </svg>
  );
}

function OliveSprig({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={className} fill="currentColor">
      <path d="M8 56C24 44 36 30 56 8l2 2C38 32 26 46 10 58z" />
      <ellipse cx="22" cy="40" rx="9" ry="3.5" transform="rotate(-50 22 40)" />
      <ellipse cx="34" cy="26" rx="9" ry="3.5" transform="rotate(-20 34 26)" />
      <ellipse cx="30" cy="38" rx="8" ry="3" transform="rotate(20 30 38)" />
      <ellipse cx="44" cy="22" rx="8" ry="3" transform="rotate(30 44 22)" />
      <circle cx="40" cy="32" r="4" />
    </svg>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/metadata";
import { getOfferingImage, getOffering } from "@/lib/content";
import { getLiveProductPage, getProductPageData, getRenderableProductPages, productPath } from "@/lib/product-pages";
import ProductPageLayout from "@/components/product/ProductPageLayout";

/**
 * Individual menu item pages: /menu/{slug} (first sample: /menu/fried-mozzarella).
 * Only pages with status "preview" or "published" in content/menu/product-pages
 * render; every other slug is a real HTTP 404 (proxy.ts answers before
 * rendering). "/menu" itself still redirects permanently to "/" (next.config.ts).
 * docs/product-pages/PRODUCT_PAGE_ARCHITECTURE.md.
 */
export function generateStaticParams() {
  // Every non-draft page is prerendered (Cache Components needs at least one
  // entry, also on production while no page is published yet). A page that is
  // not live in this environment renders the 404 page, and proxy.ts already
  // answers its URL with HTTP 404 before rendering.
  return getRenderableProductPages().map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps<"/menu/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = getLiveProductPage(slug);
  if (!page) return {};
  const offering = getOffering(page.primaryOfferingId);
  const image = offering && !page.heroImageOmitted ? getOfferingImage(offering) : null;
  return pageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: productPath(page.slug),
    absoluteTitle: true,
    // Preview pages are always noindex; published pages follow the site-wide switch.
    indexable: page.status === "published",
    image: image ? { url: image.src, width: image.width, height: image.height, alt: image.alt } : undefined,
    type: "article",
  });
}

/**
 * `params` is read directly (same as app/[category]/page.tsx): every live
 * page is fully prerendered by generateStaticParams, so the whole page is in
 * the static HTML.
 *
 * Performance audit 2026-12-05 (docs/PERFORMANCE_AUDIT.md): the earlier
 * page-level <Suspense> made React send the (large) finished page AFTER a
 * short fallback and swap it in with a script. On phones the footer first
 * appeared inside the screen and then jumped down (CLS 0.174), and the hero
 * photo (LCP) only painted after the swap.
 */
export default async function ProductPage({ params }: PageProps<"/menu/[slug]">) {
  const { slug } = await params;
  const page = getLiveProductPage(slug);
  if (!page) notFound();
  return <ProductPageLayout data={getProductPageData(page)} />;
}

import { SAMPLE_IMAGE_HOSTS } from "./imageHosts";

/**
 * Sample-catalogue listings carry made-up prices, so the UI never shows those
 * prices: it shows "Check price on <store>" instead. Sample listings are the
 * only ones whose photo is a local /products/* file or comes from a sample photo
 * host (Open Library covers, StockSnap); live providers always return a retailer
 * CDN URL. Works for saved snapshots too (no schema change).
 */
export function isSampleListing(p: { imageUrl: string }): boolean {
  if (p.imageUrl.startsWith("/products/")) return true;
  try {
    return SAMPLE_IMAGE_HOSTS.includes(new URL(p.imageUrl).hostname);
  } catch {
    return false;
  }
}

/** Amazon.in listings (including Amazon Luxury), which fall under the Associates Program rules. */
export function isAmazonListing(p: { retailerId: string }): boolean {
  return p.retailerId === "amazon" || p.retailerId === "amazon-luxury";
}

/**
 * Whether the UI must not show this listing's price (or rating), and say
 * "Check price on <store>" instead:
 * - sample listings, whose prices are made up;
 * - Amazon listings unless the price came live from the Creators API. The
 *   Associates Program Operating Agreement only allows Amazon prices that
 *   Amazon serves or that come from its API, so a price copied by hand (the
 *   built-in catalogue) or saved earlier (wishlists) is never shown.
 */
export function hidesPrice(p: { imageUrl: string; retailerId: string; priceLive?: boolean }): boolean {
  return isSampleListing(p) || (isAmazonListing(p) && !p.priceLive);
}

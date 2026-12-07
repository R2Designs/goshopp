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

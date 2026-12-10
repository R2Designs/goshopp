/**
 * Retailer image CDNs that real providers are likely to return. Used by
 * next.config.ts (next/image remotePatterns) and to validate shared lists.
 * The built-in catalogue also uses retailer-hosted product photos.
 */
export const SAMPLE_IMAGE_HOSTS = ["covers.openlibrary.org", "cdn.stocksnap.io"];

export const RETAILER_IMAGE_HOSTS = [
  "m.media-amazon.com",
  "images-eu.ssl-images-amazon.com",
  "*.flixcart.com",
  "images.meesho.com",
  "assets.ajio.com",
  "img.tatacliq.com",
  "*.nykaa.com",
  "*.nykaafashion.com",
  "cdn.zeptonow.com",
  "instamart-media-assets.swiggy.com",
  "media-assets.swiggy.com",
  "cdn.grofers.com",
  "media-ik.croma.com",
  "media.tatacroma.com",
  "assets.myntassets.com",
  "*.pepperfry.com",
  "vsprod.vijaysales.com",
  "assets-jiocdn.ajio.com",
  "cdn.shopify.com",
  // Sample catalogue photos: Open Library book covers and CC0 StockSnap photos.
  ...SAMPLE_IMAGE_HOSTS,
];

/**
 * Amazon's product photos. The Associates rules forbid storing or caching them,
 * so these load straight from Amazon (next/image `unoptimized`) instead of going
 * through the image optimizer, which caches.
 */
export function isAmazonImage(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === "m.media-amazon.com" || host.endsWith(".ssl-images-amazon.com");
  } catch {
    return false;
  }
}

/** True for a same-origin path ("/products/x.jpg") or an https URL on an allowed image host. */
export function isAllowedImageUrl(url: string): boolean {
  if (url.startsWith("/") && !url.startsWith("//") && !url.includes("\\")) return true;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  if (u.protocol !== "https:") return false;
  const host = u.hostname.toLowerCase();
  return RETAILER_IMAGE_HOSTS.some((h) =>
    h.startsWith("*.") ? host.endsWith(h.slice(1)) && host.length > h.length - 1 : host === h,
  );
}

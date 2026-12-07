import { GIFT_CATALOG } from "./giftCatalog";
import { HAND_PICKED } from "./handPicked";
import { getRetailer } from "./retailers";
import type { Product } from "./types";

/**
 * The built-in catalogue: real listings only, each with its exact product page,
 * the store's own photo and the price seen when it was captured.
 * - lib/giftCatalog.ts: the Luxury Gift Catalog (Amazon, Myntra, Tata CLiQ Luxury, Nykaa).
 * - lib/handPicked.ts: products added by hand from affiliate stores.
 * There are no made-up sample products any more.
 */

/** Small deterministic hash so the dataset is identical on every run. */
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function slugify(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function build(): Product[] {
  const out: Product[] = [];
  const seen = new Set<string>();
  const push = (p: Product) => {
    if (seen.has(p.id)) return;
    seen.add(p.id);
    out.push(p);
  };

  for (const [
    giftId,
    store,
    category,
    title,
    brand,
    price,
    mrp,
    rating,
    ,
    position,
    url,
    image,
  ] of GIFT_CATALOG) {
    const retailer = getRetailer(store);
    if (!retailer) throw new Error(`Unknown retailer in giftCatalog: ${store}`);
    push({
      id: `${store}--${slugify(title).slice(0, 80).replace(/-$/, "")}-${giftId.toLowerCase()}`,
      title,
      brand: brand || undefined,
      price,
      mrp: mrp > price ? mrp : undefined,
      currency: "INR",
      imageUrl: image,
      productUrl: url,
      retailerId: store,
      tier: retailer.tier,
      category,
      ...(rating > 0 ? { rating } : {}),
      // Higher on the store's own bestseller / popularity list ranks higher here.
      curatedScore: Math.round(Math.max(0.1, 0.95 - position / 60) * 100) / 100,
    });
  }

  for (const hp of HAND_PICKED) {
    const retailer = getRetailer(hp.store);
    if (!retailer) throw new Error(`Unknown retailer in handPicked: ${hp.store}`);
    push({
      id: `${hp.store}--${slugify(hp.title)}`,
      title: hp.title,
      brand: hp.brand || undefined,
      price: hp.price,
      mrp: hp.mrp > hp.price ? hp.mrp : undefined,
      currency: "INR",
      imageUrl: hp.image,
      productUrl: hp.url,
      retailerId: hp.store,
      tier: retailer.tier,
      category: hp.category,
      curatedScore: hp.curated,
    });
  }
  // Real products with exact pages and store photos (lib/handPicked.ts).
  for (const hp of HAND_PICKED) {
    const retailer = getRetailer(hp.store);
    if (!retailer) throw new Error(`Unknown retailer in handPicked: ${hp.store}`);
    out.push({
      id: `${hp.store}--${slugify(hp.title)}`,
      title: hp.title,
      brand: hp.brand || undefined,
      price: hp.price,
      mrp: hp.mrp > hp.price ? hp.mrp : undefined,
      currency: "INR",
      imageUrl: hp.image,
      productUrl: hp.url,
      retailerId: hp.store,
      tier: retailer.tier,
      category: hp.category,
      curatedScore: hp.curated,
    });
  }
  return out;
}

/** The built-in catalogue of real listings. */
export const MOCK_PRODUCTS: Product[] = build();

const byId = new Map(MOCK_PRODUCTS.map((p) => [p.id, p]));
export function getMockProduct(id: string): Product | undefined {
  return byId.get(id);
}

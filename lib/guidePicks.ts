import "server-only";
import { isAmazonGiftPick } from "./amazonGiftPicks";
import { rank } from "./ranking";
import { searchProducts } from "./search";
import type { Product, ResultSection } from "./types";

const PER_SECTION = 6;

/**
 * The "all"-mode sections for a guide's query, trimmed for a landing page.
 * Never throws: a slow or failing provider just means a page without picks.
 */
export async function getGuidePicks(query: string): Promise<ResultSection[]> {
  try {
    const products = await searchProducts(query, undefined, AbortSignal.timeout(6000));
    return rank(products, "all").map((s) => ({ ...s, products: s.products.slice(0, PER_SECTION) }));
  } catch (err) {
    console.warn(`[guides] picks for "${query}" failed:`, String(err));
    return [];
  }
}

/** The hand-picked Amazon gifts that match a gift guide's query, best first. Never throws. */
export async function getAmazonGiftPicks(query: string, limit = 8): Promise<Product[]> {
  try {
    const products = await searchProducts(query, undefined, AbortSignal.timeout(6000));
    return products
      .filter(isAmazonGiftPick)
      .sort((a, b) => (b.curatedScore ?? 0) - (a.curatedScore ?? 0))
      .slice(0, limit);
  } catch (err) {
    console.warn(`[guides] Amazon picks for "${query}" failed:`, String(err));
    return [];
  }
}

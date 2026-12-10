/** Shared domain types for goshopp. */

export type Tier = "premium" | "everyday" | "budget";

export type Mode = "all" | "unique" | "budget";

export const MODES: Mode[] = ["all", "unique", "budget"];

export function isMode(v: unknown): v is Mode {
  return typeof v === "string" && (MODES as string[]).includes(v);
}

export interface Product {
  id: string;
  title: string;
  brand?: string;
  price: number;
  mrp?: number;
  currency: "INR";
  imageUrl: string;
  productUrl: string;
  retailerId: string;
  tier: Tier;
  category?: string;
  rating?: number;
  /** 0–1, used for "Something Unique" ranking. */
  curatedScore?: number;
  /**
   * Sample-catalogue row with no real product page (its link is only a store
   * search). Hidden from results unless SHOW_PLACEHOLDER_PRODUCTS=1; delete
   * every seed row that gets this flag to remove them for good.
   */
  placeholder?: boolean;
  /**
   * True only when the price was fetched live from the store's own API just now
   * (e.g. the Amazon Creators API). Amazon's Associates rules allow showing an
   * Amazon price only in that case, so Amazon listings without it show
   * "Check price on Amazon" instead. Never stored in saved snapshots.
   */
  priceLive?: boolean;
}

export interface SearchOptions {
  limit: number;
  signal: AbortSignal;
  /** Optional 6-digit Indian pincode. Providers may ignore it. */
  pincode?: string;
}

export interface LookupOptions {
  signal: AbortSignal;
}

export interface SearchProvider {
  id: string;
  name: string;
  tier: Tier;
  /** false when API keys are missing; the provider is then skipped. */
  enabled(): boolean;
  search(q: string, opts: SearchOptions): Promise<Product[]>;
  /**
   * Optional: fetch the current listing for product ids this provider issued
   * (used by the price-drop check). Return only the ids it recognises; unknown
   * or discontinued ids are simply left out.
   */
  lookup?(ids: string[], opts: LookupOptions): Promise<Product[]>;
}

export interface ResultSection {
  id: string;
  title: string;
  products: Product[];
}

/** A section as the search API returns it: one page of products plus where to continue. */
export interface PagedSection extends ResultSection {
  /** Products in the whole section, not just this page. */
  total: number;
  /** Opaque; pass back as `cursor` for the next page. null when there is no more. */
  nextCursor: string | null;
}

export interface SearchResponse {
  query: string;
  mode: Mode;
  /** Products across every section. */
  total: number;
  /** First page of each section, or just the requested section when `cursor` was sent. */
  sections: PagedSection[];
  tookMs: number;
}

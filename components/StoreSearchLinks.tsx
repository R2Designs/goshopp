import { queryCategories } from "@/lib/matching";
import { getRetailer } from "@/lib/retailers";

/**
 * "Shop <query> on Amazon / Flipkart / …": one link per big store, straight to
 * that store's own search results. Each goes through /go, so it carries the
 * affiliate tag (Amazon Associates, Cuelinks), and it works for any query, even
 * ones the catalogue has nothing for. Prices are the store's own, live.
 */
const STORES = ["amazon", "flipkart", "myntra", "ajio-luxe", "croma", "nykaa-fashion"];
/** Some categories have their own set of stores that actually sell them. */
const CATEGORY_STORES: Record<string, string[]> = {
  book: ["amazon", "flipkart", "crossword"],
  "home-decor": ["amazon", "flipkart", "pepperfry", "ikea", "myntra"],
};

function storesFor(q: string): string[] {
  const cats = queryCategories(q);
  const hit = Object.keys(CATEGORY_STORES).find((c) => cats.has(c as never));
  return hit ? CATEGORY_STORES[hit] : STORES;
}

export function storeSearchHref(retailerId: string, query: string): string | null {
  const r = getRetailer(retailerId);
  if (!r) return null;
  const url = r.searchUrl(query);
  return `/go/${encodeURIComponent(`search--${r.id}`)}?u=${encodeURIComponent(url)}`;
}

export function StoreSearchLinks({ query, className = "" }: { query: string; className?: string }) {
  const q = query.trim();
  if (!q) return null;
  return (
    <nav aria-label={`Search stores for ${q}`} className={className}>
      <p className="text-muted-ink mb-2.5 text-sm">
        See live prices for <span className="text-ink font-semibold">“{q}”</span> at:
      </p>
      <ul className="flex flex-wrap gap-2">
        {storesFor(q).map((id) => {
          const r = getRetailer(id);
          const href = storeSearchHref(id, q);
          if (!r || !href) return null;
          return (
            <li key={id}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="border-line text-ink hover:bg-soft inline-flex items-center gap-1.5 rounded-full border bg-white px-3.5 py-2 text-sm font-semibold transition-colors"
              >
                {r.name} <span aria-hidden>↗</span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

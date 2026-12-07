import { queryCategories } from "@/lib/matching";
import { getRetailer } from "@/lib/retailers";

/**
 * "Shop <query> on Amazon / Flipkart / …": one link per big store, straight to
 * that store's own search results. Each goes through /go, so it carries the
 * affiliate tag (Amazon Associates, Cuelinks), and it works for any query, even
 * ones the catalogue has nothing for. Prices are the store's own, live.
 */
const STORES = ["amazon", "flipkart", "myntra", "ajio", "tata-cliq", "nykaa", "croma"];

/** Each catalogue category gets the stores that actually sell it, best fit first. */
const CATEGORY_STORES: Record<string, string[]> = {
  book: ["amazon", "flipkart", "crossword"],
  "home-decor": ["amazon", "flipkart", "pepperfry", "ikea", "myntra"],
  "table-lamp": ["pepperfry", "ikea", "amazon", "flipkart"],
  kettle: ["croma", "vijay-sales", "amazon", "flipkart", "tata-cliq"],
  "coffee-maker": ["croma", "vijay-sales", "amazon", "flipkart", "tata-cliq"],
  headphones: ["croma", "vijay-sales", "boat", "tata-cliq", "amazon", "flipkart"],
  perfume: ["nykaa", "nykaa-luxe", "forest-essentials", "kama-ayurveda", "myntra", "amazon"],
  sneakers: ["myntra", "ajio", "tata-cliq", "decathlon", "amazon", "flipkart"],
  "linen-shirt": ["myntra", "ajio", "uniqlo", "h-and-m", "tata-cliq", "amazon"],
  handbag: ["tata-cliq-luxury", "ajio-luxe", "myntra", "ajio", "h-and-m", "amazon"],
};

/**
 * Store groups for common searches outside the catalogue's categories,
 * matched on whole words in the query.
 */
const KEYWORD_STORES: { words: string[]; stores: string[] }[] = [
  {
    words: [
      "jewellery",
      "jewelry",
      "ring",
      "rings",
      "necklace",
      "earrings",
      "bangle",
      "bracelet",
      "gold",
      "diamond",
      "pendant",
    ],
    stores: ["tanishq", "tata-cliq", "myntra", "amazon"],
  },
  {
    words: ["watch", "watches", "smartwatch"],
    stores: ["tanishq", "tata-cliq", "croma", "boat", "amazon", "flipkart"],
  },
  {
    words: [
      "skincare",
      "serum",
      "moisturiser",
      "moisturizer",
      "sunscreen",
      "lipstick",
      "makeup",
      "shampoo",
      "face",
      "cream",
      "beauty",
      "ayurvedic",
    ],
    stores: ["nykaa", "forest-essentials", "kama-ayurveda", "myntra", "amazon"],
  },
  {
    words: [
      "phone",
      "mobile",
      "iphone",
      "laptop",
      "tv",
      "television",
      "fridge",
      "refrigerator",
      "ac",
      "washing",
      "microwave",
      "tablet",
      "camera",
    ],
    stores: ["croma", "vijay-sales", "tata-cliq", "amazon", "flipkart"],
  },
  {
    words: ["earbuds", "speaker", "speakers", "soundbar", "neckband"],
    stores: ["boat", "croma", "vijay-sales", "amazon", "flipkart"],
  },
  {
    words: [
      "cycle",
      "bicycle",
      "yoga",
      "gym",
      "running",
      "football",
      "cricket",
      "badminton",
      "tent",
      "trekking",
      "sports",
    ],
    stores: ["decathlon", "amazon", "flipkart"],
  },
  {
    words: [
      "tshirt",
      "t-shirt",
      "tshirts",
      "hoodie",
      "joggers",
      "jeans",
      "shorts",
      "dress",
      "kurta",
      "jacket",
      "sweatshirt",
    ],
    stores: ["myntra", "ajio", "h-and-m", "uniqlo", "bewakoof", "tata-cliq", "amazon"],
  },
];

function storesFor(q: string): string[] {
  const cats = queryCategories(q);
  const hit = Object.keys(CATEGORY_STORES).find((c) => cats.has(c as never));
  if (hit) return CATEGORY_STORES[hit];
  const words = new Set(q.toLowerCase().split(/[^a-z0-9-]+/));
  const group = KEYWORD_STORES.find((g) => g.words.some((w) => words.has(w)));
  return group ? group.stores : STORES;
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

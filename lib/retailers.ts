import type { Tier } from "./types";

/** Product categories the mock dataset covers (real providers can return anything). */
export type Category =
  | "kettle"
  | "sneakers"
  | "perfume"
  | "table-lamp"
  | "headphones"
  | "linen-shirt"
  | "handbag"
  | "coffee-maker"
  | "book"
  | "home-decor";

export interface Retailer {
  id: string;
  name: string;
  tier: Tier;
  homepage: string;
  /** Hostnames we will redirect to from /go (prevents open redirects). */
  domains: string[];
  /** Path to a logo in /public, once we have permission to use one. */
  logo?: string;
  /** Two-letter fallback mark until real logos are licensed. */
  monogram: string;
  /** Approximate brand colour, for small accents only. */
  brandColor: string;
  /** Delivers in minutes; tiles get a "Near you" badge when a pincode is set. */
  quickCommerce?: boolean;
  /** Public search page; mock products link here so clicks land somewhere real. */
  searchUrl: (q: string) => string;
}

const enc = encodeURIComponent;

/**
 * Retailer registry. Add or remove a store here; providers reference stores by `id`.
 * Tier drives which section a product appears in.
 */
export const RETAILERS: Retailer[] = [
  // ── Premium / luxury ────────────────────────────────────────────────
  {
    id: "tata-cliq-luxury",
    name: "Tata CLiQ Luxury",
    tier: "premium",
    homepage: "https://luxury.tatacliq.com",
    domains: ["luxury.tatacliq.com", "tatacliq.com"],
    monogram: "TL",
    brandColor: "#1A1A1A",
    searchUrl: (q) => `https://luxury.tatacliq.com/search/?text=${enc(q)}`,
  },
  {
    id: "nykaa-luxe",
    name: "Nykaa Luxe",
    tier: "premium",
    homepage: "https://www.nykaa.com/luxe",
    domains: ["nykaa.com"],
    monogram: "NL",
    brandColor: "#E80071",
    searchUrl: (q) => `https://www.nykaa.com/search/result/?q=${enc(q)}`,
  },
  {
    id: "ajio-luxe",
    name: "Ajio Luxe",
    tier: "premium",
    homepage: "https://www.ajio.com/luxe",
    domains: ["ajio.com"],
    monogram: "AL",
    brandColor: "#2C4152",
    searchUrl: (q) => `https://www.ajio.com/search/?text=${enc(q)}`,
  },

  {
    // Jewellery and watches (Tata). Affiliate via Cuelinks.
    id: "tanishq",
    name: "Tanishq",
    tier: "premium",
    homepage: "https://www.tanishq.co.in",
    domains: ["tanishq.co.in"],
    monogram: "Tq",
    brandColor: "#832729",
    searchUrl: (q) => `https://www.tanishq.co.in/search?q=${enc(q)}`,
  },
  {
    // Luxury Ayurvedic beauty. Affiliate via Cuelinks.
    id: "forest-essentials",
    name: "Forest Essentials",
    tier: "premium",
    homepage: "https://www.forestessentialsindia.com",
    domains: ["forestessentialsindia.com"],
    monogram: "FE",
    brandColor: "#5B4A2E",
    searchUrl: (q) => `https://www.forestessentialsindia.com/extsearch/result/?q=${enc(q)}`,
  },
  {
    // Luxury Ayurvedic beauty. Affiliate via Cuelinks and Admitad.
    id: "kama-ayurveda",
    name: "Kama Ayurveda",
    tier: "premium",
    homepage: "https://www.kamaayurveda.com",
    domains: ["kamaayurveda.com"],
    monogram: "KA",
    brandColor: "#1F1F1F",
    searchUrl: (q) => `https://www.kamaayurveda.com/in/search?q=${enc(q)}`,
  },

  // ── Everyday / quick-commerce ───────────────────────────────────────
  {
    id: "swiggy-instamart",
    name: "Swiggy Instamart",
    tier: "everyday",
    homepage: "https://www.swiggy.com/instamart",
    domains: ["swiggy.com"],
    monogram: "IM",
    brandColor: "#FC8019",
    quickCommerce: true,
    searchUrl: (q) => `https://www.swiggy.com/instamart/search?query=${enc(q)}`,
  },
  {
    id: "zepto",
    name: "Zepto",
    tier: "everyday",
    homepage: "https://www.zeptonow.com",
    domains: ["zeptonow.com", "zepto.com"],
    monogram: "Ze",
    brandColor: "#5A1E96",
    quickCommerce: true,
    searchUrl: (q) => `https://www.zeptonow.com/search?query=${enc(q)}`,
  },
  {
    id: "croma",
    name: "Croma",
    tier: "everyday",
    homepage: "https://www.croma.com",
    domains: ["croma.com"],
    monogram: "Cr",
    brandColor: "#00A99D",
    searchUrl: (q) => `https://www.croma.com/searchB?q=${enc(q)}`,
  },
  {
    id: "myntra",
    name: "Myntra",
    tier: "everyday",
    homepage: "https://www.myntra.com",
    domains: ["myntra.com"],
    monogram: "My",
    brandColor: "#FF3F6C",
    searchUrl: (q) => `https://www.myntra.com/${enc(q.trim().toLowerCase().replace(/\s+/g, "-"))}`,
  },
  {
    id: "nykaa-fashion",
    name: "Nykaa Fashion",
    tier: "everyday",
    homepage: "https://www.nykaafashion.com",
    domains: ["nykaafashion.com"],
    monogram: "NF",
    brandColor: "#FC2779",
    searchUrl: (q) => `https://www.nykaafashion.com/catalogsearch/result/?q=${enc(q)}`,
  },
  {
    id: "pepperfry",
    name: "Pepperfry",
    tier: "everyday",
    homepage: "https://www.pepperfry.com",
    domains: ["pepperfry.com"],
    monogram: "Pf",
    brandColor: "#F16521",
    searchUrl: (q) => `https://www.pepperfry.com/site_product/search?q=${enc(q)}`,
  },
  {
    id: "ikea",
    name: "IKEA",
    tier: "everyday",
    homepage: "https://www.ikea.com/in/en/",
    domains: ["ikea.com"],
    monogram: "IK",
    brandColor: "#0058A3",
    // Affiliate: IKEA India is available through EarnKaro (no product API/feed yet).
    searchUrl: (q) => `https://www.ikea.com/in/en/search/?q=${enc(q)}`,
  },
  {
    id: "crossword",
    name: "Crossword",
    tier: "everyday",
    homepage: "https://www.crossword.in",
    domains: ["crossword.in"],
    monogram: "Cw",
    brandColor: "#E21F26",
    // India's bookstore chain; used for the Books category.
    searchUrl: (q) => `https://www.crossword.in/search?q=${enc(q)}`,
  },

  {
    // Fashion and electronics. Affiliate via Cuelinks.
    id: "tata-cliq",
    name: "Tata CLiQ",
    tier: "everyday",
    homepage: "https://www.tatacliq.com",
    domains: ["tatacliq.com"],
    monogram: "TC",
    brandColor: "#DA1C5C",
    searchUrl: (q) => `https://www.tatacliq.com/search/?searchCategory=all&text=${enc(q)}`,
  },
  {
    // Affiliate via Cuelinks.
    id: "ajio",
    name: "Ajio",
    tier: "everyday",
    homepage: "https://www.ajio.com",
    domains: ["ajio.com"],
    monogram: "Aj",
    brandColor: "#2C4152",
    searchUrl: (q) => `https://www.ajio.com/search/?text=${enc(q)}`,
  },
  {
    // Beauty and skincare. Affiliate via Cuelinks.
    id: "nykaa",
    name: "Nykaa",
    tier: "everyday",
    homepage: "https://www.nykaa.com",
    domains: ["nykaa.com"],
    monogram: "Ny",
    brandColor: "#FC2779",
    searchUrl: (q) => `https://www.nykaa.com/search/result/?q=${enc(q)}`,
  },
  {
    // Electronics and appliances. Affiliate via Cuelinks.
    id: "vijay-sales",
    name: "Vijay Sales",
    tier: "everyday",
    homepage: "https://www.vijaysales.com",
    domains: ["vijaysales.com"],
    monogram: "VS",
    brandColor: "#E31E24",
    searchUrl: (q) => `https://www.vijaysales.com/search-listing?q=${enc(q)}`,
  },
  {
    // Affiliate via Cuelinks.
    id: "h-and-m",
    name: "H&M",
    tier: "everyday",
    homepage: "https://www2.hm.com/en_in/",
    domains: ["hm.com"],
    monogram: "HM",
    brandColor: "#E50010",
    searchUrl: (q) => `https://www2.hm.com/en_in/search-results.html?q=${enc(q)}`,
  },
  {
    // Affiliate via Cuelinks.
    id: "uniqlo",
    name: "Uniqlo",
    tier: "everyday",
    homepage: "https://www.uniqlo.com/in/en/",
    domains: ["uniqlo.com"],
    monogram: "Uq",
    brandColor: "#FF0000",
    searchUrl: (q) => `https://www.uniqlo.com/in/en/search?q=${enc(q)}`,
  },

  {
    // Premium brands sold on Amazon.in (Amazon Luxury Stores). Same domain and
    // affiliate tag as "amazon", but listed with the premium stores.
    id: "amazon-luxury",
    name: "Amazon Luxury",
    tier: "premium",
    homepage: "https://www.amazon.in/luxury",
    domains: ["amazon.in"],
    monogram: "AX",
    brandColor: "#232F3E",
    searchUrl: (q) => `https://www.amazon.in/s?k=${enc(q)}`,
  },
  // ── Budget ──────────────────────────────────────────────────────────
  {
    id: "amazon",
    name: "Amazon.in",
    tier: "budget",
    homepage: "https://www.amazon.in",
    domains: ["amazon.in"],
    monogram: "Am",
    brandColor: "#FF9900",
    searchUrl: (q) => `https://www.amazon.in/s?k=${enc(q)}`,
  },
  {
    id: "flipkart",
    name: "Flipkart",
    tier: "budget",
    homepage: "https://www.flipkart.com",
    domains: ["flipkart.com", "dl.flipkart.com"],
    monogram: "Fk",
    brandColor: "#2874F0",
    searchUrl: (q) => `https://www.flipkart.com/search?q=${enc(q)}`,
  },
  {
    id: "blinkit",
    name: "Blinkit",
    tier: "budget",
    homepage: "https://blinkit.com",
    domains: ["blinkit.com"],
    monogram: "Bk",
    brandColor: "#F8CB46",
    quickCommerce: true,
    searchUrl: (q) => `https://blinkit.com/s/?q=${enc(q)}`,
  },
  {
    id: "meesho",
    name: "Meesho",
    tier: "budget",
    homepage: "https://www.meesho.com",
    domains: ["meesho.com"],
    monogram: "Me",
    brandColor: "#9F2089",
    searchUrl: (q) => `https://www.meesho.com/search?q=${enc(q)}`,
  },
  {
    // Audio and wearables. Affiliate via Cuelinks.
    id: "boat",
    name: "boAt",
    tier: "budget",
    homepage: "https://www.boat-lifestyle.com",
    domains: ["boat-lifestyle.com"],
    monogram: "bA",
    brandColor: "#E10600",
    searchUrl: (q) => `https://www.boat-lifestyle.com/search?q=${enc(q)}`,
  },
  {
    // Casual fashion. Affiliate via Cuelinks.
    id: "bewakoof",
    name: "Bewakoof",
    tier: "budget",
    homepage: "https://www.bewakoof.com",
    domains: ["bewakoof.com"],
    monogram: "Bw",
    brandColor: "#FDD835",
    searchUrl: (q) => `https://www.bewakoof.com/search/${enc(q)}`,
  },
  {
    // Sports and outdoor. Affiliate via Cuelinks.
    id: "decathlon",
    name: "Decathlon",
    tier: "budget",
    homepage: "https://www.decathlon.in",
    domains: ["decathlon.in"],
    monogram: "Dc",
    brandColor: "#0082C3",
    searchUrl: (q) => `https://www.decathlon.in/search?query=${enc(q)}`,
  },
];

const byId = new Map(RETAILERS.map((r) => [r.id, r]));

export function getRetailer(id: string): Retailer | undefined {
  return byId.get(id);
}

/** True if `url` is https and points at one of our retailers' domains. */
export function isRetailerUrl(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    return RETAILERS.some((r) => r.domains.some((d) => host === d || host.endsWith(`.${d}`)));
  } catch {
    return false;
  }
}

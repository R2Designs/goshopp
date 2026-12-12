/**
 * Gift finder: turns a gift brief (lib/giftBrief.ts) into a few gift categories
 * that suit the person and the occasion, each with a reason and the catalogue
 * products that fit the budget, best first.
 *
 * Scoring is deliberately simple and explainable:
 * - each signal (life stage, relationship, occasion, interests) adds weight to
 *   the categories it suits; an explicit category overrides them all;
 * - budget removes products outside it, and categories with nothing left;
 * - products rank on the catalogue's curation score, words in the title that
 *   match the brief (a "reading" lamp for a reader), gift sets for occasions
 *   where they're expected, and how close the price sits to the budget.
 */
import { CATEGORY_BAR } from "./categories";
import {
  categoryLabel,
  formatRupees,
  interpretBrief,
  type GiftBrief,
  type InterpretedBrief,
  type LifeStage,
} from "./giftBrief";
import { normalize } from "./matching";
import { dedupe } from "./ranking";
import type { Category } from "./retailers";
import type { Product } from "./types";

type Weights = Partial<Record<Category, number>>;

const STAGE: Record<LifeStage, Weights> = {
  child: { book: 1, headphones: 0.6, sneakers: 0.6, "table-lamp": 0.5 },
  teen: { headphones: 1, sneakers: 1, book: 0.6, perfume: 0.4, handbag: 0.3, "table-lamp": 0.3 },
  young: {
    headphones: 0.9,
    perfume: 0.9,
    sneakers: 0.8,
    handbag: 0.7,
    "linen-shirt": 0.7,
    "coffee-maker": 0.6,
    book: 0.5,
  },
  adult: {
    perfume: 0.8,
    "coffee-maker": 0.8,
    headphones: 0.6,
    "linen-shirt": 0.6,
    handbag: 0.6,
    book: 0.6,
    "table-lamp": 0.5,
    "home-decor": 0.5,
    kettle: 0.4,
  },
  elder: {
    book: 1,
    "table-lamp": 0.9,
    "home-decor": 0.8,
    kettle: 0.8,
    "linen-shirt": 0.6,
    perfume: 0.4,
    "coffee-maker": 0.3,
    sneakers: 0.3,
    headphones: 0.2,
  },
  couple: { "home-decor": 1, "coffee-maker": 0.9, kettle: 0.8, "table-lamp": 0.8, perfume: 0.4 },
};

const OCCASION: Record<string, Weights> = {
  birthday: { perfume: 0.3, headphones: 0.3 },
  wedding: { "home-decor": 1, "coffee-maker": 0.9, "table-lamp": 0.8, kettle: 0.7, perfume: 0.5 },
  engagement: { perfume: 0.9, "home-decor": 0.8, "coffee-maker": 0.6, handbag: 0.5 },
  anniversary: { perfume: 1, "home-decor": 0.7, handbag: 0.6, "coffee-maker": 0.6, "table-lamp": 0.5 },
  housewarming: { "table-lamp": 1, "home-decor": 1, kettle: 0.8, "coffee-maker": 0.8 },
  diwali: { "home-decor": 1, "table-lamp": 0.7, "coffee-maker": 0.5, book: 0.5, perfume: 0.5 },
  festive: { "home-decor": 1, "table-lamp": 0.6, "coffee-maker": 0.5, book: 0.5, perfume: 0.5 },
  rakhi: { perfume: 0.8, handbag: 0.7, headphones: 0.7, sneakers: 0.5 },
  valentines: { perfume: 1, handbag: 0.7, headphones: 0.5 },
  "mothers-day": { perfume: 1, handbag: 0.8, "home-decor": 0.7, book: 0.5 },
  "fathers-day": { headphones: 0.8, perfume: 0.8, "coffee-maker": 0.7, "linen-shirt": 0.6, book: 0.5 },
  retirement: { book: 1, "coffee-maker": 0.8, "table-lamp": 0.7, "home-decor": 0.6, "linen-shirt": 0.5 },
  graduation: { headphones: 1, handbag: 0.8, perfume: 0.6, "coffee-maker": 0.6, "linen-shirt": 0.5 },
  "new-job": { handbag: 1, headphones: 0.8, "coffee-maker": 0.6, perfume: 0.6, "linen-shirt": 0.6 },
  farewell: { book: 0.8, handbag: 0.7, "coffee-maker": 0.7, perfume: 0.6, "home-decor": 0.5 },
  baby: { "home-decor": 0.8, "coffee-maker": 0.7, "table-lamp": 0.6, kettle: 0.6 },
  "thank-you": { "home-decor": 1, book: 0.7, perfume: 0.6, "coffee-maker": 0.5 },
  "get-well": { book: 1, "home-decor": 0.8, headphones: 0.6, kettle: 0.4 },
  "just-because": {},
};

/** Work relationships: keep it tasteful, skip clothes and bags. */
const PROFESSIONAL = new Set(["boss", "colleague", "client", "teacher", "neighbour"]);
const PERSONAL_FIT: Category[] = ["linen-shirt", "sneakers", "handbag"];

/** Title words that make a product a better fit for a life stage or occasion. */
const STAGE_WORDS: Record<LifeStage, string[]> = {
  child: ["kids", "illustrated", "children", "junior"],
  teen: ["wireless", "earbuds", "gaming", "bass"],
  young: ["wireless", "mini", "travel"],
  adult: ["classic", "premium", "leather"],
  elder: [
    "reading",
    "bedside",
    "classic",
    "brass",
    "comfort",
    "walking",
    "collection",
    "large",
    "history",
    "cotton",
  ],
  couple: ["set", "pair", "duo", "two", "dinner", "serving", "espresso"],
};
const STAGE_AVOID: Partial<Record<LifeStage, string[]>> = {
  elder: [
    "gaming",
    "running",
    "gym",
    "kids",
    "children",
    "puppy",
    "harry potter",
    "riordan",
    "wimpy",
    "percy jackson",
    "chanel",
  ],
  adult: ["kids", "children", "puppy"],
  young: ["kids", "children", "puppy"],
  couple: ["kids", "children", "puppy", "gaming"],
  child: ["eau de parfum", "leather"],
};

const GIFT_SET =
  /\b(?:gift (?:set|box|pack|bundle)|discovery (?:set|collection)|box(?:ed)? set|duo|hamper|bundle|set of (?:[2-9]|two|three|four))\b/;
const FOR_HIM = /\b(?:men|mens|male|man|homme|for him|uomo|sauvage|aventus|bleu de)\b/;
const FOR_HER =
  /\b(?:women|womens|woman|female|ladies|femme|for her|pour elle|idole|libre|mademoiselle|la vie est belle|miss dior|good girl)\b/;
const GENDERED = new Set<Category>(["perfume", "sneakers", "linen-shirt", "handbag"]);
const SET_OCCASIONS = new Set(["wedding", "diwali", "festive", "thank-you", "anniversary"]);

/** Why a category suits: shown under its name. Stage-specific lines win. */
const WHY: Record<Category, { base: string } & Partial<Record<LifeStage, string>>> = {
  "table-lamp": {
    base: "A warm light for evenings in",
    elder: "Good light for reading and evenings in",
    couple: "A warm light for their new rooms",
  },
  "home-decor": {
    base: "Vases, candles and pieces they’ll keep on display",
    couple: "Something beautiful for the home they’re making",
    elder: "Something lovely for the room they spend most time in",
  },
  kettle: {
    base: "For the daily cup of chai or coffee",
    elder: "Makes the morning chai easier, every single day",
    couple: "A good-looking kitchen essential for two",
  },
  "coffee-maker": {
    base: "Café-style coffee at home",
    couple: "Weekend coffee rituals for two",
  },
  book: {
    base: "Gift editions and collections worth keeping",
    elder: "Beautiful editions to enjoy at an easy pace",
    child: "Stories and illustrated editions",
  },
  perfume: {
    base: "Signature scents and gift sets",
    couple: "Fragrance sets they can share",
  },
  headphones: {
    base: "Music, calls and quiet commutes",
    teen: "Wireless sound for music, games and classes",
    elder: "Simple, comfortable sound for music and calls",
  },
  sneakers: {
    base: "Everyday sneakers from brands they’ll love",
    elder: "Comfortable shoes for morning walks",
    teen: "Sneakers they’ll actually want to wear",
  },
  "linen-shirt": {
    base: "Breathable linen for Indian summers",
    elder: "Soft, breathable linen for everyday comfort",
  },
  handbag: {
    base: "Bags they’ll carry every day",
  },
};

export type GiftSection = {
  category: Category;
  label: string;
  /** Search the main results page runs for this category. */
  query: string;
  tint: string;
  reason: string;
  /** Short tags for what drove it ("Housewarming", "Loves reading"). */
  because: string[];
  /** Products in the budget for this category (before the cut to `products`). */
  total: number;
  /** True when nothing fitted the budget and these are the closest prices instead. */
  overBudget?: boolean;
  products: Product[];
};

export type GiftFinderResult = {
  headline: string;
  summary: string;
  sections: GiftSection[];
  /** A mix of the best of each section. */
  picks: Product[];
  /** A product type we don't list ("watches"): the page links to store searches. */
  storeQuery?: string;
};

const PER_SECTION = 10;
const PICKS = 12;

function pronoun(b: InterpretedBrief): string {
  if (b.stage === "couple") return "they";
  return b.gender === "him" ? "he" : b.gender === "her" ? "she" : "they";
}

export function headlineFor(b: InterpretedBrief): string {
  const who = b.relation
    ? ["him", "her", "myself", "couple", "parents", "grandparents"].includes(b.relation.id)
      ? b.relation.id === "myself"
        ? "you"
        : b.relation.id === "couple"
          ? "the couple"
          : ["parents", "grandparents"].includes(b.relation.id)
            ? `your ${b.relation.label}`
            : b.relation.id
      : `your ${b.relation.label}`
    : b.whoText
      ? b.whoText.replace(/^(?:my|for)\s+/i, "your ")
      : undefined;
  if (b.occasion?.forCouple && b.relation && b.stage === "couple" && b.relation.id !== "couple") {
    return `Gift ideas for your ${b.relation.label}’s ${b.occasion.label.toLowerCase()}`;
  }
  if (who && b.occasion) return `${b.occasion.label} gift ideas for ${who}`;
  if (who) return `Gift ideas for ${who}`;
  if (b.occasion) return `${b.occasion.label} gift ideas`;
  if (b.categories.length === 1) return `Gift-worthy ${categoryLabel(b.categories[0])}`;
  return "Gift ideas, hand-picked";
}

export function summaryFor(b: InterpretedBrief): string {
  const parts: string[] = [];
  if (b.ageMin !== undefined || b.ageMax !== undefined) {
    parts.push(
      b.ageMin !== undefined && b.ageMax !== undefined
        ? `Aged ${b.ageMin}–${b.ageMax}`
        : `Aged ${b.ageMin ?? b.ageMax}`,
    );
  }
  if (b.interests.length || b.likeWords.length) {
    parts.push(`loves ${[...b.interests.map((i) => i.label), ...b.likeWords].join(", ")}`);
  }
  if (b.budgetMax !== undefined) {
    parts.push(
      b.budgetMin !== undefined
        ? `${formatRupees(b.budgetMin)}–${formatRupees(b.budgetMax)}`
        : `under ${formatRupees(b.budgetMax)}`,
    );
  }
  const s = parts.join(" · ");
  return s
    ? s.charAt(0).toUpperCase() + s.slice(1)
    : "Picked from 1,000+ gifts across India’s favourite stores";
}

function categoryScores(b: InterpretedBrief): Map<Category, { score: number; because: string[] }> {
  const scores = new Map<Category, { score: number; because: string[] }>();
  const add = (w: Weights, factor: number, tag?: string) => {
    for (const [cat, v] of Object.entries(w) as [Category, number][]) {
      const cur = scores.get(cat) ?? { score: 0, because: [] };
      cur.score += v * factor;
      if (tag && v >= 0.6 && !cur.because.includes(tag)) cur.because.push(tag);
      scores.set(cat, cur);
    }
  };

  if (b.categories.length) {
    for (const c of b.categories) scores.set(c, { score: 10, because: ["You asked for it"] });
    return scores;
  }

  // Interests are the strongest signal, then the occasion, then who they are.
  for (const it of b.interests) {
    add(Object.fromEntries(it.categories.map((c, i) => [c, 1.4 - i * 0.2])), 1, `Loves ${it.label}`);
  }
  if (b.occasion) add(OCCASION[b.occasion.id] ?? {}, 1.1, b.occasion.label);
  if (b.stage) {
    const stageTag =
      b.stage === "elder"
        ? "Loved by grandparents"
        : b.stage === "couple"
          ? "For two"
          : b.stage === "teen"
            ? "Teen favourite"
            : undefined;
    add(STAGE[b.stage], 0.8, stageTag);
  }
  if (scores.size === 0) add(STAGE.adult, 1);

  if (b.relation && PROFESSIONAL.has(b.relation.id)) {
    for (const c of PERSONAL_FIT) scores.delete(c);
  }
  // Handbags are mostly women's styles; for him only work and travel bags make sense.
  if (b.gender === "him") {
    const bag = scores.get("handbag");
    if (bag) bag.score *= 0.4;
  }
  return scores;
}

function fitsGender(p: Product, b: InterpretedBrief): boolean {
  if (!GENDERED.has(p.category as Category) || b.gender === "them") return true;
  const t = normalize(p.title);
  if (/\bunisex\b/.test(t)) return true;
  const him = FOR_HIM.test(t);
  const her = FOR_HER.test(t);
  if (b.gender === "him") {
    if (her && !him) return false;
    // Without a "men" tag, only work/travel styles count as bags for him.
    if (
      p.category === "handbag" &&
      !him &&
      !/\b(?:laptop|travel|weekender|duffle|duffel|briefcase|messenger|backpack|work)\b/.test(t)
    )
      return false;
  }
  if (b.gender === "her" && him && !her) return false;
  return true;
}

function productScore(p: Product, b: InterpretedBrief, words: string[], avoid: string[]): number {
  const t = ` ${normalize(`${p.title} ${p.brand ?? ""}`)} `;
  let s = p.curatedScore ?? 0.4;
  const hits = words.filter((w) => t.includes(` ${w}`)).length;
  s += Math.min(hits, 3) * 0.18;
  if (avoid.some((w) => t.includes(` ${w}`))) s -= 0.5;
  if (b.occasion && SET_OCCASIONS.has(b.occasion.id) && GIFT_SET.test(t)) s += 0.15;
  if (b.stage === "couple" && GIFT_SET.test(t)) s += 0.1;
  if (p.rating) s += (p.rating - 4) * 0.08;
  if (b.budgetMax) {
    // People tend to spend close to their budget: favour the upper part of the range.
    s += 0.2 * Math.min(1, p.price / b.budgetMax);
  }
  return s;
}

function inBudget(p: Product, b: InterpretedBrief): boolean {
  if (b.budgetMax !== undefined && p.price > b.budgetMax) return false;
  if (b.budgetMin !== undefined && p.price < b.budgetMin * 0.9) return false;
  return true;
}

/** Keep variety: at most `n` products from one brand in a list. */
function brandCap(products: Product[], n: number): Product[] {
  const seen = new Map<string, number>();
  const kept: Product[] = [];
  const spill: Product[] = [];
  for (const p of products) {
    const k = normalize(p.brand ?? p.title.split(" ")[0]);
    const c = seen.get(k) ?? 0;
    if (c < n) {
      kept.push(p);
      seen.set(k, c + 1);
    } else spill.push(p);
  }
  return [...kept, ...spill];
}

export function findGifts(brief: GiftBrief, catalogue: readonly Product[]): GiftFinderResult {
  const b = interpretBrief(brief);
  const scores = categoryScores(b);
  const words = [
    ...b.interests.flatMap((i) => i.boost),
    ...b.likeWords,
    ...(b.stage ? STAGE_WORDS[b.stage] : []),
  ].map((w) => normalize(w));
  const avoid = (b.stage && STAGE_AVOID[b.stage]) ?? [];
  const live = dedupe(catalogue.filter((p) => !p.placeholder));

  const sections: GiftSection[] = [];
  const ranked = [...scores.entries()].sort((x, y) => y[1].score - x[1].score);
  for (const [cat, { score, because }] of ranked) {
    if (score <= 0) continue;
    const pool = live.filter((p) => p.category === cat && fitsGender(p, b));
    const fitting = pool.filter((p) => inBudget(p, b));
    const explicit = b.categories.includes(cat);
    let list = fitting;
    let overBudget = false;
    if (fitting.length < 2) {
      if (!explicit) continue;
      // They asked for this category: show the nearest prices rather than nothing.
      list = [...pool].sort((x, y) => x.price - y.price).slice(0, PER_SECTION);
      overBudget = list.length > 0;
    }
    if (list.length === 0) continue;
    const sorted = brandCap(
      [...list].sort((x, y) => productScore(y, b, words, avoid) - productScore(x, b, words, avoid)),
      2,
    );
    const bar = CATEGORY_BAR.find((c) => c.id === cat)!;
    const why = WHY[cat];
    let reason = (b.stage && why[b.stage]) || why.base;
    const interest = b.interests.find((i) => i.categories.includes(cat));
    if (interest && !explicit)
      reason = `Because ${pronoun(b)} love${pronoun(b) === "they" ? "" : "s"} ${interest.label}. ${reason}`;
    sections.push({
      category: cat,
      label: bar.label,
      query: bar.query,
      tint: bar.tint,
      reason,
      because: because.slice(0, 2),
      total: list.length,
      overBudget: overBudget || undefined,
      products: sorted.slice(0, PER_SECTION),
    });
    if (sections.length >= 5) break;
  }

  // Top picks: round-robin through the sections so every idea is represented.
  const picks: Product[] = [];
  for (let round = 0; picks.length < PICKS && round < PER_SECTION; round++) {
    for (const s of sections) {
      const p = s.products[round];
      if (p && !s.overBudget && picks.length < PICKS) picks.push(p);
    }
  }

  return {
    headline: headlineFor(b),
    summary: summaryFor(b),
    sections,
    picks,
    storeQuery: b.categoryText
      ? `${b.categoryText}${b.gender === "him" ? " for men" : b.gender === "her" ? " for women" : ""}`
      : undefined,
  };
}

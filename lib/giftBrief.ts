/**
 * The gift brief: who a gift is for, their age, the occasion, a category, a
 * budget and what they like. It is filled two ways that stay in step:
 *
 * - free text (typed or spoken), read by `parseGiftText`, and
 * - the guided sentence's editable slots on the homepage.
 *
 * Every field is the text the shopper sees in its slot. `interpretBrief` turns
 * that text into structured values (relation, age range, ₹ range, categories)
 * for the recommender in lib/giftFinder.ts. Client-safe: no catalogue imports.
 */
import { CATEGORY_BAR } from "./categories";
import { editDistance, SYNONYMS } from "./matching";
import type { Category } from "./retailers";

export const BRIEF_FIELDS = ["who", "ageFrom", "ageTo", "occasion", "category", "budget", "likes"] as const;
export type BriefField = (typeof BRIEF_FIELDS)[number];
export type GiftBrief = Partial<Record<BriefField, string>>;

/* ───────────────────────── Vocabulary ───────────────────────── */

export type Gender = "him" | "her" | "them";
export type LifeStage = "child" | "teen" | "young" | "adult" | "elder" | "couple";

export type Relation = {
  id: string;
  /** How it reads in the sentence: "my grandfather". */
  label: string;
  /** Words people type or say for it (matched as whole words, longest first). */
  words: readonly string[];
  gender: Gender;
  /** Typical age range, used as a hint in the age slots (never sent unless typed). */
  ages: readonly [number, number];
  stage: LifeStage;
};

export const RELATIONS: readonly Relation[] = [
  {
    id: "grandfather",
    label: "grandfather",
    words: [
      "grandfather",
      "grandpa",
      "granddad",
      "grand dad",
      "dadaji",
      "dada ji",
      "dada",
      "nanaji",
      "nana ji",
      "nana",
    ],
    gender: "him",
    ages: [65, 85],
    stage: "elder",
  },
  {
    id: "grandmother",
    label: "grandmother",
    words: ["grandmother", "grandma", "granny", "dadiji", "dadi ji", "dadi", "naniji", "nani ji", "nani"],
    gender: "her",
    ages: [65, 85],
    stage: "elder",
  },
  {
    id: "grandparents",
    label: "grandparents",
    words: ["grandparents", "grand parents"],
    gender: "them",
    ages: [65, 85],
    stage: "elder",
  },
  {
    id: "father-in-law",
    label: "father-in-law",
    words: ["father in law", "father-in-law", "sasurji", "sasur"],
    gender: "him",
    ages: [50, 75],
    stage: "adult",
  },
  {
    id: "mother-in-law",
    label: "mother-in-law",
    words: ["mother in law", "mother-in-law", "saasuma", "saas"],
    gender: "her",
    ages: [50, 75],
    stage: "adult",
  },
  {
    id: "brother-in-law",
    label: "brother-in-law",
    words: ["brother in law", "brother-in-law", "jijaji", "jiju", "jija", "devar", "saala", "sala"],
    gender: "him",
    ages: [22, 45],
    stage: "young",
  },
  {
    id: "sister-in-law",
    label: "sister-in-law",
    words: ["sister in law", "sister-in-law", "bhabhi", "bhabhiji", "nanad", "saali", "sali"],
    gender: "her",
    ages: [22, 45],
    stage: "young",
  },
  {
    id: "parents",
    label: "parents",
    words: ["parents", "mom and dad", "mum and dad", "mummy papa", "in laws", "in-laws"],
    gender: "them",
    ages: [50, 75],
    stage: "couple",
  },
  {
    id: "father",
    label: "father",
    words: ["father", "dad", "daddy", "papa", "pappa", "pitaji", "baba"],
    gender: "him",
    ages: [45, 70],
    stage: "adult",
  },
  {
    id: "mother",
    label: "mother",
    words: ["mother", "mom", "mum", "mummy", "mommy", "maa", "mamma", "amma", "mataji"],
    gender: "her",
    ages: [45, 70],
    stage: "adult",
  },
  {
    id: "husband",
    label: "husband",
    words: ["husband", "hubby", "pati"],
    gender: "him",
    ages: [25, 55],
    stage: "adult",
  },
  {
    id: "wife",
    label: "wife",
    words: ["wife", "wifey", "patni", "missus"],
    gender: "her",
    ages: [25, 55],
    stage: "adult",
  },
  {
    id: "boyfriend",
    label: "boyfriend",
    words: ["boyfriend", "bf"],
    gender: "him",
    ages: [20, 35],
    stage: "young",
  },
  {
    id: "girlfriend",
    label: "girlfriend",
    words: ["girlfriend", "gf"],
    gender: "her",
    ages: [20, 35],
    stage: "young",
  },
  {
    id: "partner",
    label: "partner",
    words: ["partner", "fiance", "fiancee", "spouse", "better half", "valentine"],
    gender: "them",
    ages: [22, 50],
    stage: "adult",
  },
  {
    id: "couple",
    label: "the couple",
    words: ["couple", "newlyweds", "newly weds", "bride and groom", "newly married couple", "the newlyweds"],
    gender: "them",
    ages: [24, 35],
    stage: "couple",
  },
  {
    id: "brother",
    label: "brother",
    words: [
      "brother",
      "bro",
      "bhai",
      "bhaiya",
      "bhaiyya",
      "younger brother",
      "elder brother",
      "big brother",
      "little brother",
    ],
    gender: "him",
    ages: [18, 40],
    stage: "young",
  },
  {
    id: "sister",
    label: "sister",
    words: [
      "sister",
      "sis",
      "didi",
      "behen",
      "bahen",
      "younger sister",
      "elder sister",
      "big sister",
      "little sister",
    ],
    gender: "her",
    ages: [18, 40],
    stage: "young",
  },
  { id: "son", label: "son", words: ["son", "beta"], gender: "him", ages: [8, 25], stage: "teen" },
  {
    id: "daughter",
    label: "daughter",
    words: ["daughter", "beti"],
    gender: "her",
    ages: [8, 25],
    stage: "teen",
  },
  {
    id: "uncle",
    label: "uncle",
    words: ["uncle", "chacha", "chachaji", "mamaji", "mama", "tauji", "fufaji", "mausaji"],
    gender: "him",
    ages: [45, 70],
    stage: "adult",
  },
  {
    id: "aunt",
    label: "aunt",
    words: ["aunt", "aunty", "auntie", "chachi", "mami", "mausi", "bua", "taiji", "masi"],
    gender: "her",
    ages: [45, 70],
    stage: "adult",
  },
  {
    id: "nephew",
    label: "nephew",
    words: ["nephew", "bhatija", "bhanja"],
    gender: "him",
    ages: [8, 25],
    stage: "teen",
  },
  {
    id: "niece",
    label: "niece",
    words: ["niece", "bhatiji", "bhanji"],
    gender: "her",
    ages: [8, 25],
    stage: "teen",
  },
  { id: "cousin", label: "cousin", words: ["cousin"], gender: "them", ages: [18, 35], stage: "young" },
  {
    id: "best-friend",
    label: "best friend",
    words: ["best friend", "bestie", "bff", "best buddy"],
    gender: "them",
    ages: [20, 35],
    stage: "young",
  },
  {
    id: "friend",
    label: "friend",
    words: ["friend", "buddy", "pal", "dost", "yaar", "roommate", "flatmate"],
    gender: "them",
    ages: [20, 40],
    stage: "young",
  },
  {
    id: "boss",
    label: "boss",
    words: ["boss", "manager", "team lead", "mentor"],
    gender: "them",
    ages: [30, 55],
    stage: "adult",
  },
  {
    id: "colleague",
    label: "colleague",
    words: ["colleague", "coworker", "co worker", "co-worker", "teammate", "team mate", "office friend"],
    gender: "them",
    ages: [22, 45],
    stage: "adult",
  },
  {
    id: "client",
    label: "client",
    words: ["client", "customer", "business partner", "vendor"],
    gender: "them",
    ages: [30, 60],
    stage: "adult",
  },
  {
    id: "teacher",
    label: "teacher",
    words: ["teacher", "professor", "guru", "coach", "sir", "maam", "ma am"],
    gender: "them",
    ages: [30, 60],
    stage: "adult",
  },
  {
    id: "neighbour",
    label: "neighbour",
    words: ["neighbour", "neighbor", "host", "hosts"],
    gender: "them",
    ages: [30, 65],
    stage: "adult",
  },
  {
    id: "him",
    label: "him",
    words: ["him", "a man", "a guy", "for men", "male"],
    gender: "him",
    ages: [20, 50],
    stage: "adult",
  },
  {
    id: "her",
    label: "her",
    words: ["her", "a woman", "a lady", "for women", "female"],
    gender: "her",
    ages: [20, 50],
    stage: "adult",
  },
  {
    id: "myself",
    label: "myself",
    words: ["myself", "for me", "self"],
    gender: "them",
    ages: [20, 50],
    stage: "adult",
  },
];

export type Occasion = {
  id: string;
  /** How it reads after "for": "a housewarming". */
  phrase: string;
  /** Short chip label. */
  label: string;
  words: readonly string[];
  /** Gift-giving for two people (the recipient's wedding etc.). */
  forCouple?: boolean;
};

export const OCCASIONS: readonly Occasion[] = [
  {
    id: "birthday",
    phrase: "their birthday",
    label: "Birthday",
    words: ["birthday", "bday", "b day", "b'day", "janamdin", "janmdin", "turning"],
  },
  {
    id: "wedding",
    phrase: "a wedding",
    label: "Wedding",
    words: [
      "wedding",
      "marriage",
      "shaadi",
      "shadi",
      "vivah",
      "reception",
      "sangeet",
      "mehendi",
      "mehndi",
      "haldi",
      "getting married",
    ],
    forCouple: true,
  },
  {
    id: "engagement",
    phrase: "an engagement",
    label: "Engagement",
    words: ["engagement", "roka", "sagai", "ring ceremony", "getting engaged"],
    forCouple: true,
  },
  {
    id: "anniversary",
    phrase: "an anniversary",
    label: "Anniversary",
    words: ["anniversary", "anniv"],
    forCouple: true,
  },
  {
    id: "housewarming",
    phrase: "a housewarming",
    label: "Housewarming",
    words: [
      "housewarming",
      "house warming",
      "griha pravesh",
      "grihapravesh",
      "griha parvesh",
      "new home",
      "new house",
      "new flat",
      "new apartment",
      "moving in",
      "moved in",
      "new place",
    ],
  },
  {
    id: "diwali",
    phrase: "Diwali",
    label: "Diwali",
    words: ["diwali", "deepavali", "dhanteras", "bhai dooj", "bhaidooj"],
  },
  {
    id: "rakhi",
    phrase: "Raksha Bandhan",
    label: "Rakhi",
    words: ["raksha bandhan", "rakshabandhan", "rakhi"],
  },
  {
    id: "festive",
    phrase: "the festive season",
    label: "Festive",
    words: [
      "festive",
      "festival",
      "christmas",
      "xmas",
      "eid",
      "holi",
      "navratri",
      "durga puja",
      "pongal",
      "onam",
      "new year",
      "lohri",
      "karwa chauth",
      "secret santa",
    ],
  },
  {
    id: "valentines",
    phrase: "Valentine’s Day",
    label: "Valentine’s",
    words: ["valentine's day", "valentines day", "valentine", "valentines", "date night"],
  },
  {
    id: "mothers-day",
    phrase: "Mother’s Day",
    label: "Mother’s Day",
    words: ["mother's day", "mothers day"],
  },
  {
    id: "fathers-day",
    phrase: "Father’s Day",
    label: "Father’s Day",
    words: ["father's day", "fathers day"],
  },
  {
    id: "retirement",
    phrase: "a retirement",
    label: "Retirement",
    words: ["retirement", "retiring", "retired"],
  },
  {
    id: "graduation",
    phrase: "a graduation",
    label: "Graduation",
    words: ["graduation", "graduating", "convocation", "passing out", "results", "exams"],
  },
  {
    id: "new-job",
    phrase: "a new job",
    label: "New job",
    words: ["new job", "promotion", "promoted", "first job", "first salary", "joining"],
  },
  {
    id: "farewell",
    phrase: "a farewell",
    label: "Farewell",
    words: ["farewell", "leaving", "send off", "send-off", "moving abroad", "going abroad"],
  },
  {
    id: "baby",
    phrase: "a new baby",
    label: "New baby",
    words: [
      "baby shower",
      "godh bharai",
      "new baby",
      "new born",
      "newborn",
      "new parents",
      "naming ceremony",
    ],
  },
  {
    id: "thank-you",
    phrase: "a thank-you",
    label: "Thank you",
    words: ["thank you", "thankyou", "thanks", "appreciation", "teachers day", "teacher's day"],
  },
  {
    id: "get-well",
    phrase: "a get-well-soon",
    label: "Get well",
    words: ["get well", "get well soon", "recovery", "recovering", "hospital"],
  },
  {
    id: "just-because",
    phrase: "no reason at all",
    label: "Just because",
    words: ["just because", "no reason", "surprise", "random"],
  },
];

export type Interest = {
  id: string;
  label: string;
  words: readonly string[];
  categories: readonly Category[];
  /** Title words that make a product a better fit. */ boost: readonly string[];
};

export const INTERESTS: readonly Interest[] = [
  {
    id: "reading",
    label: "reading",
    words: ["reading", "books", "book", "novels", "bookworm", "reader", "literature", "poetry", "stories"],
    categories: ["book", "table-lamp"],
    boost: ["reading", "book", "edition", "collection", "desk", "study", "bedside"],
  },
  {
    id: "coffee",
    label: "coffee",
    words: ["coffee", "espresso", "cappuccino", "latte", "cafe", "brewing", "barista"],
    categories: ["coffee-maker"],
    boost: ["coffee", "espresso", "brew", "french press", "pour over"],
  },
  {
    id: "tea",
    label: "tea",
    words: ["tea", "chai", "green tea", "chai lover"],
    categories: ["kettle", "home-decor"],
    boost: ["tea", "kettle", "gooseneck"],
  },
  {
    id: "cooking",
    label: "cooking",
    words: ["cooking", "baking", "kitchen", "food", "foodie", "chef", "hosting", "entertaining"],
    categories: ["kettle", "coffee-maker", "home-decor"],
    boost: ["kitchen", "set", "kettle"],
  },
  {
    id: "music",
    label: "music",
    words: ["music", "songs", "podcasts", "singing", "guitar", "audiophile", "concerts", "bollywood"],
    categories: ["headphones"],
    boost: ["headphones", "wireless", "noise", "sound"],
  },
  {
    id: "gaming",
    label: "gaming",
    words: ["gaming", "games", "gamer", "playstation", "xbox", "esports"],
    categories: ["headphones"],
    boost: ["gaming", "headset", "bass"],
  },
  {
    id: "fitness",
    label: "fitness",
    words: [
      "fitness",
      "gym",
      "running",
      "runner",
      "jogging",
      "walking",
      "morning walks",
      "yoga",
      "workout",
      "sports",
      "cricket",
      "football",
      "badminton",
      "trekking",
      "hiking",
      "cycling",
    ],
    categories: ["sneakers", "headphones"],
    boost: ["running", "sport", "walking", "training", "open ear", "earbuds"],
  },
  {
    id: "travel",
    label: "travel",
    words: [
      "travel",
      "travelling",
      "traveling",
      "trips",
      "travels",
      "commute",
      "commuting",
      "wanderlust",
      "flying",
    ],
    categories: ["handbag", "headphones", "book"],
    boost: ["travel", "weekender", "tote", "noise", "cancelling", "duffle"],
  },
  {
    id: "fashion",
    label: "fashion",
    words: ["fashion", "style", "dressing up", "clothes", "shopping", "fashionista", "outfits"],
    categories: ["handbag", "linen-shirt", "sneakers", "perfume"],
    boost: [],
  },
  {
    id: "fragrance",
    label: "fragrances",
    words: ["perfume", "perfumes", "fragrance", "fragrances", "scents", "attar", "smelling good"],
    categories: ["perfume"],
    boost: ["gift set", "discovery", "eau de parfum"],
  },
  {
    id: "home",
    label: "decorating",
    words: ["home decor", "decor", "decorating", "interiors", "interior design", "candles", "aesthetic"],
    categories: ["home-decor", "table-lamp"],
    boost: ["vase", "candle", "diffuser", "decor"],
  },
  {
    id: "gardening",
    label: "gardening",
    words: ["gardening", "garden", "plants", "plant parent", "flowers", "plant lover"],
    categories: ["home-decor"],
    boost: ["vase", "planter", "flower", "botanical"],
  },
  {
    id: "art",
    label: "art and design",
    words: ["art", "design", "painting", "drawing", "architecture", "photography", "museums", "history"],
    categories: ["book", "home-decor"],
    boost: ["art", "design", "history", "illustrated", "sculpture"],
  },
  {
    id: "tech",
    label: "gadgets",
    words: ["tech", "gadgets", "techie", "technology", "electronics", "geek"],
    categories: ["headphones", "coffee-maker"],
    boost: ["wireless", "smart", "noise", "bluetooth"],
  },
  {
    id: "work",
    label: "work from home",
    words: ["work from home", "wfh", "studying", "study", "working late", "workaholic"],
    categories: ["table-lamp", "headphones", "coffee-maker"],
    boost: ["desk", "study", "led", "noise", "cancelling"],
  },
  {
    id: "spiritual",
    label: "spirituality",
    words: [
      "spiritual",
      "spirituality",
      "meditation",
      "puja",
      "pooja",
      "prayer",
      "devotional",
      "bhajans",
      "mandir",
    ],
    categories: ["home-decor", "book"],
    boost: ["diya", "candle", "diffuser", "brass", "aroma"],
  },
  {
    id: "relaxing",
    label: "relaxing",
    words: ["relaxing", "relaxation", "self care", "self-care", "pampering", "wellness", "spa", "sleep"],
    categories: ["home-decor", "perfume"],
    boost: ["candle", "diffuser", "aroma", "calm"],
  },
];

/** Category slot suggestions: the catalogue's categories as people say them. */
export const CATEGORY_CHOICES = CATEGORY_BAR.map((c) => ({
  id: c.id,
  label: CATEGORY_SLOT_LABEL(c.id),
}));

function CATEGORY_SLOT_LABEL(id: Category): string {
  return {
    kettle: "kettles",
    sneakers: "sneakers",
    perfume: "perfume",
    "table-lamp": "lamps",
    headphones: "headphones",
    "linen-shirt": "linen clothing",
    handbag: "bags",
    "coffee-maker": "coffee gear",
    book: "books",
    "home-decor": "home décor",
  }[id];
}
export const categoryLabel = CATEGORY_SLOT_LABEL;

/* ───────────────────────── Helpers ───────────────────────── */

/** Lower-case, unify quotes, keep digits, ₹ and the punctuation the patterns need. */
function clean(s: string): string {
  return ` ${s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim()} `;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Whole-word regex for a phrase; "'s" possessives and simple plurals match too. */
function wordRe(word: string): RegExp {
  return new RegExp(`(?<![a-z0-9])${escape(word).replace(/ /g, "[\\s-]+")}(?:'s|s'|s)?(?![a-z0-9])`);
}

type Match<T> = { item: T; word: string; index: number };

/** Earliest whole-word match of any item's words; longer words win ties ("grandfather" over "father"). */
function findFirst<T extends { words: readonly string[] }>(
  text: string,
  items: readonly T[],
): Match<T> | null {
  let best: Match<T> | null = null;
  for (const item of items) {
    for (const word of item.words) {
      const m = wordRe(word).exec(text);
      if (!m) continue;
      if (!best || m.index < best.index || (m.index === best.index && word.length > best.word.length)) {
        best = { item, word, index: m.index };
      }
    }
  }
  return best;
}

function findAll<T extends { id: string; words: readonly string[] }>(text: string, items: readonly T[]): T[] {
  return items
    .flatMap((item) => {
      const idx = Math.min(
        ...item.words.map((w) => {
          const m = wordRe(w).exec(text);
          return m ? m.index : Infinity;
        }),
      );
      return Number.isFinite(idx) ? [{ item, idx }] : [];
    })
    .sort((a, b) => a.idx - b.idx)
    .map((x) => x.item);
}

/** "5k" → 5000, "1.5 lakh" → 150000, "2,499" → 2499. */
export function parseAmount(num: string, unit?: string): number | null {
  const n = Number(num.replace(/,/g, ""));
  if (!Number.isFinite(n) || n <= 0) return null;
  const u = (unit ?? "").trim();
  if (u === "k" || u === "thousand" || u === "grand") return Math.round(n * 1000);
  if (u === "l" || u === "lakh" || u === "lakhs" || u === "lac" || u === "lacs")
    return Math.round(n * 100000);
  return Math.round(n);
}

export function formatRupees(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`;
}

/**
 * Product categories named in a sentence. Whole words only, so "watches" never
 * turns into "satchel"; a short query ("kettel", "sneekers") still gets the
 * search box's typo tolerance.
 */
function productCategories(text: string): Category[] {
  const exact = (Object.entries(SYNONYMS) as [Category, string[]][])
    .flatMap(([cat, terms]) => {
      const idx = Math.min(...terms.map((t) => wordRe(t).exec(text)?.index ?? Infinity));
      return Number.isFinite(idx) ? [{ cat, idx }] : [];
    })
    .sort((a, b) => a.idx - b.idx)
    .map((x) => x.cat);
  const t = text.trim().replace(/e?s$/, "");
  if (exact.length || !t || t.split(" ").length > 3) return exact;
  // One typo away from a category word ("kettel", "sneekers").
  return (Object.entries(SYNONYMS) as [Category, string[]][])
    .filter(([, terms]) =>
      terms.some((term) => term.length > 3 && editDistance(t, term.replace(/e?s$/, "")) <= 1),
    )
    .map(([cat]) => cat);
}

/* ───────────────────────── Free-text parser ───────────────────────── */

const NUM = "(\\d{1,3}(?:,\\d{2,3})+|\\d+(?:\\.\\d+)?)";
const UNIT = "\\s*(k|thousand|grand|lakhs?|lacs?|l)?(?![a-z])";
const MONEY_PREFIX = "(?:₹|rs\\.?|inr|rupees?)?\\s*";

/** Budget in the text, as the slot shows it: "5,000", "2,000–5,000". Also returns the span to strip. */
function parseBudget(text: string): { value: string; span: string } | null {
  // A range with a currency mark or a k/lakh unit: "₹2000-5000", "2k to 5k", "between 2000 and 5000 rupees".
  const range = new RegExp(
    `(?:between\\s+)?${MONEY_PREFIX}${NUM}${UNIT}\\s*(?:-|to|and)\\s*${MONEY_PREFIX}${NUM}${UNIT}(\\s*(?:rupees|rs|inr|bucks|budget))?`,
  );
  const r = range.exec(text);
  if (r) {
    const hasMoney =
      /₹|rs|inr|rupee/.test(r[0]) || r[2] || r[4] || r[5] || Number(r[3].replace(/,/g, "")) >= 300;
    if (hasMoney) {
      const lo = parseAmount(r[1], r[2] ?? r[4]);
      const hi = parseAmount(r[3], r[4]);
      if (lo && hi && hi > lo)
        return { value: `${lo.toLocaleString("en-IN")}–${hi.toLocaleString("en-IN")}`, span: r[0] };
    }
  }
  // "under 5000", "below 5k", "budget of ₹3,000", "around 2k", "max 10000", "₹4000".
  const single = new RegExp(
    `(under|below|less than|upto|up to|within|max(?:imum)?|not more than|no more than|budget(?: is| of)?|around|about|approx(?:imately)?|roughly|~)?\\s*(₹|rs\\.?|inr)?\\s*${NUM}${UNIT}(\\s*(?:rupees|rs|inr|bucks|budget))?`,
    "g",
  );
  for (const m of text.matchAll(single)) {
    const [whole, word, cur, num, unit, suffix] = m;
    if (!word && !cur && !unit && !suffix) continue;
    const amount = parseAmount(num, unit);
    if (!amount || amount < 100) continue;
    if (word && /around|about|approx|roughly|~/.test(word)) {
      const lo = Math.round((amount * 0.7) / 100) * 100;
      const hi = Math.round((amount * 1.25) / 100) * 100;
      return { value: `${lo.toLocaleString("en-IN")}–${hi.toLocaleString("en-IN")}`, span: whole };
    }
    return { value: amount.toLocaleString("en-IN"), span: whole };
  }
  return null;
}

/** Age in the text: "aged 70-80", "70 year old", "in his 70s", "turning 60", "teenage". */
function parseAge(text: string): { from?: string; to?: string; span: string } | null {
  const pats: [RegExp, (m: RegExpExecArray) => [number, number?]][] = [
    [
      /(?:aged?|ages|between)\s*(\d{1,3})\s*(?:-|to|and)\s*(\d{1,3})(?:\s*(?:years?|yrs?)(?:\s*old)?)?/,
      (m) => [+m[1], +m[2]],
    ],
    [/(\d{1,3})\s*(?:-|to)\s*(\d{1,3})\s*(?:years?|yrs?|y\/?o)(?:\s*old)?/, (m) => [+m[1], +m[2]]],
    [/(?:aged?|age)\s*(?:is\s*)?(\d{1,3})/, (m) => [+m[1]]],
    [/(\d{1,3})\s*(?:-\s*)?(?:years?|yrs?|y\/?o|year-old)(?:\s*old)?/, (m) => [+m[1]]],
    [/in (?:his|her|their) (?:early |mid |late )?(\d)0'?s/, (m) => [+m[1] * 10, +m[1] * 10 + 9]],
    [/(?:turning|turns|turned)\s*(\d{1,3})/, (m) => [+m[1]]],
    [/(\d{1,3})(?:st|nd|rd|th)\s*(?:birthday|bday|b'day)/, (m) => [+m[1]]],
  ];
  for (const [re, get] of pats) {
    const m = re.exec(text);
    if (!m) continue;
    const [a, b] = get(m);
    if (a > 110 || (b !== undefined && (b > 110 || b < a))) continue;
    return { from: String(a), to: b !== undefined && b !== a ? String(b) : undefined, span: m[0] };
  }
  const words: [RegExp, number, number][] = [
    [/\b(?:toddler)\b/, 1, 4],
    [/\b(?:kid|kids|child|children)\b/, 5, 12],
    [/\b(?:teen|teens|teenager|teenage|teenaged)\b/, 13, 19],
    [/\b(?:college|student|students)\b/, 18, 24],
    [/\b(?:elderly|senior citizen|seniors|old age)\b/, 65, 85],
  ];
  for (const [re, a, b] of words) {
    const m = re.exec(text);
    if (m) return { from: String(a), to: String(b), span: m[0] };
  }
  return null;
}

const LIKE_LEADS =
  /(?:who\s+)?(?:loves?|likes?|enjoys?|adores?|is into|is a fan of|fan of|is passionate about|passionate about|is obsessed with|obsessed with|is crazy about|crazy about|hobby is|hobbies are|interested in|into)\s+([a-z ,&'/-]+?)(?=$|[.;!?]| (?:and (?:is|has|lives|turning)|but|under|below|budget|for (?:a|an|the|his|her|their|my)|aged|around|within|in (?:the|a|an)|between|₹|rs)\b)/;

/**
 * Read a free-text request into slot values. Only fields it finds are set.
 * "Something for my dadi's 80th birthday, she loves gardening, under 3k"
 *   → { who: "grandmother", ageFrom: "80", occasion: "birthday", likes: "gardening", budget: "3,000" }
 */
export function parseGiftText(input: string): GiftBrief {
  const out: GiftBrief = {};
  let text = clean(input);
  if (!text.trim()) return out;

  const budget = parseBudget(text);
  if (budget) {
    out.budget = budget.value;
    text = text.replace(budget.span, " ");
  }

  const age = parseAge(text);
  if (age) {
    if (age.from) out.ageFrom = age.from;
    if (age.to) out.ageTo = age.to;
  }

  // Interests: an explicit "loves …" phrase first, then known hobby words anywhere.
  const likes: string[] = [];
  const lead = LIKE_LEADS.exec(text);
  let rest = text;
  if (lead) {
    const phrase = lead[1]
      .replace(/\b(?:to|the|a|an|his|her|their|very|really|so|much)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const known = findAll(` ${phrase} `, INTERESTS);
    if (known.length) likes.push(...known.map((k) => k.label));
    else if (phrase && phrase.length <= 40) likes.push(phrase);
    rest = text.replace(lead[0], " ");
  }
  for (const it of findAll(rest, INTERESTS)) {
    // Words that are also categories ("perfume", "books") count as a category, not a hobby, unless after "loves".
    if (it.words.some((w) => wordRe(w).test(rest) && productCategories(` ${w} `).length > 0)) continue;
    if (!likes.includes(it.label)) likes.push(it.label);
  }
  if (likes.length) out.likes = likes.slice(0, 3).join(", ");

  // Occasion before relation, so "brother's wedding" keeps both.
  const occ = findFirst(rest, OCCASIONS);
  if (occ) out.occasion = occ.item.label.toLowerCase();

  const rel = findFirst(
    rest.replace(/\b(?:mother's|mothers|father's|fathers|teacher's|teachers) day\b/g, " "),
    RELATIONS,
  );
  if (rel) out.who = rel.item.label;

  // Category: whatever product words remain once hobbies are taken out.
  const cats = productCategories(rest);
  if (cats.length) out.category = categoryLabel(cats[0]);
  else {
    const m =
      /^\s*(?:a |an |some )?([a-z][a-z -]{2,24}?) (?=for (?:my|a|an|the|his|her|our|their)\b)/.exec(rest) ??
      /\b(?:something in|in the|category|looking for|want(?: to buy)?(?: a| an| some)?|buy(?: a| an| some)?|get (?:him|her|them)(?: a| an| some)?)\s+((?!gift|something|present|for\b)[a-z][a-z -]{2,24}?)(?=$|[.,;!?]| (?:for|under|below|who|that|aged|around|with)\b)/.exec(
        rest,
      );
    if (
      m &&
      !/\b(?:gift|gifts|present|something|idea|ideas|nice|good|special)\b/.test(m[1]) &&
      !findFirst(` ${m[1]} `, RELATIONS) &&
      !findFirst(` ${m[1]} `, OCCASIONS)
    )
      out.category = m[1].trim();
  }

  return out;
}

/* ───────────────────────── Interpretation ───────────────────────── */

export type InterpretedBrief = {
  relation?: Relation;
  /** Free-text recipient we don't recognise ("my yoga teacher's daughter"). */
  whoText?: string;
  gender: Gender;
  ageMin?: number;
  ageMax?: number;
  stage?: LifeStage;
  occasion?: Occasion;
  categories: Category[];
  /** Category text we don't stock ("watches"), searched at stores instead. */
  categoryText?: string;
  budgetMin?: number;
  budgetMax?: number;
  interests: Interest[];
  /** Interest text we don't recognise, matched against product titles. */
  likeWords: string[];
};

function stageFromAge(min?: number, max?: number): LifeStage | undefined {
  const a = min !== undefined && max !== undefined ? (min + max) / 2 : (min ?? max);
  if (a === undefined) return undefined;
  if (a < 13) return "child";
  if (a < 20) return "teen";
  if (a < 32) return "young";
  if (a < 60) return "adult";
  return "elder";
}

export function findRelation(text: string): Relation | undefined {
  const t = clean(text);
  return RELATIONS.find((r) => r.label === t.trim() || r.id === t.trim()) ?? findFirst(t, RELATIONS)?.item;
}

export function findOccasion(text: string): Occasion | undefined {
  const t = clean(text);
  return (
    OCCASIONS.find((o) => o.label.toLowerCase() === t.trim() || o.id === t.trim()) ??
    findFirst(t, OCCASIONS)?.item
  );
}

/** Budget slot text → [min, max] in rupees. "5,000" means up to ₹5,000. */
export function budgetRange(text?: string): [number | undefined, number | undefined] {
  if (!text) return [undefined, undefined];
  const t = clean(text);
  const range = new RegExp(
    `${MONEY_PREFIX}${NUM}${UNIT}\\s*(?:-|to|and)\\s*${MONEY_PREFIX}${NUM}${UNIT}`,
  ).exec(t);
  if (range) {
    const lo = parseAmount(range[1], range[2] ?? range[4]);
    const hi = parseAmount(range[3], range[4]);
    if (lo && hi) return [Math.min(lo, hi), Math.max(lo, hi)];
  }
  const single = new RegExp(`${MONEY_PREFIX}${NUM}${UNIT}`).exec(t);
  const amount = single ? parseAmount(single[1], single[2]) : null;
  return amount ? [undefined, amount] : [undefined, undefined];
}

export function interpretBrief(brief: GiftBrief): InterpretedBrief {
  const relation = brief.who ? findRelation(brief.who) : undefined;
  const occasion = brief.occasion ? findOccasion(brief.occasion) : undefined;

  const num = (s?: string) => {
    const n = s ? parseInt(s.replace(/[^\d]/g, ""), 10) : NaN;
    return Number.isFinite(n) && n > 0 && n <= 110 ? n : undefined;
  };
  let ageMin = num(brief.ageFrom);
  let ageMax = num(brief.ageTo);
  if (ageMin !== undefined && ageMax !== undefined && ageMin > ageMax) [ageMin, ageMax] = [ageMax, ageMin];

  const categories: Category[] = [];
  let categoryText: string | undefined;
  const categoryInput = brief.category?.trim();
  if (categoryInput && !/^(?:any|anything|any category|no idea|not sure)$/i.test(categoryInput)) {
    const hit = CATEGORY_CHOICES.find((c) => c.label === clean(categoryInput).trim());
    const cats = hit ? [hit.id] : productCategories(clean(categoryInput));
    if (cats.length) categories.push(...cats);
    else categoryText = categoryInput;
  }

  const interests: Interest[] = [];
  const likeWords: string[] = [];
  for (const part of (brief.likes ?? "").split(/,| and |&|\//)) {
    const p = part.trim();
    if (!p) continue;
    const known = INTERESTS.find((i) => i.label === p) ?? findFirst(clean(p), INTERESTS)?.item;
    if (known) {
      if (!interests.includes(known)) interests.push(known);
    } else
      likeWords.push(
        ...p
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length > 2),
      );
  }

  const [budgetMin, budgetMax] = budgetRange(brief.budget);

  // A wedding or anniversary of a sibling, friend or child is a gift for the couple.
  const coupleOccasion =
    occasion?.forCouple && relation && !["husband", "wife", "partner"].includes(relation.id);
  const stage: LifeStage | undefined = coupleOccasion
    ? "couple"
    : (stageFromAge(ageMin, ageMax) ?? relation?.stage);
  const gender: Gender = coupleOccasion ? "them" : (relation?.gender ?? "them");

  return {
    relation,
    whoText: !relation && brief.who?.trim() ? brief.who.trim() : undefined,
    gender,
    ageMin,
    ageMax,
    stage,
    occasion,
    categories,
    categoryText,
    budgetMin,
    budgetMax,
    interests,
    likeWords,
  };
}

/* ───────────────────────── URL + summary ───────────────────────── */

const PARAM: Record<BriefField, string> = {
  who: "for",
  ageFrom: "age",
  ageTo: "to",
  occasion: "occasion",
  category: "in",
  budget: "budget",
  likes: "likes",
};

export function briefToParams(brief: GiftBrief, text?: string): URLSearchParams {
  const sp = new URLSearchParams();
  for (const f of BRIEF_FIELDS) {
    const v = brief[f]?.trim();
    if (v) sp.set(PARAM[f], v.slice(0, 60));
  }
  if (text?.trim()) sp.set("q", text.trim().slice(0, 200));
  return sp;
}

export function briefFromParams(sp: URLSearchParams): { brief: GiftBrief; text: string } {
  const brief: GiftBrief = {};
  for (const f of BRIEF_FIELDS) {
    const v = sp.get(PARAM[f])?.trim();
    if (v) brief[f] = v.slice(0, 60);
  }
  return { brief, text: (sp.get("q") ?? "").slice(0, 200) };
}

export function hasBrief(brief: GiftBrief): boolean {
  return BRIEF_FIELDS.some((f) => brief[f]?.trim());
}

/** Short chips for the compact summary: "Grandfather", "70–80 yrs", "Housewarming", "Under ₹5,000". */
export function briefChips(brief: GiftBrief): { field: BriefField; label: string }[] {
  const chips: { field: BriefField; label: string }[] = [];
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  if (brief.who) chips.push({ field: "who", label: cap(brief.who.replace(/^my /, "")) });
  if (brief.ageFrom || brief.ageTo) {
    const a =
      brief.ageFrom && brief.ageTo ? `${brief.ageFrom}–${brief.ageTo}` : (brief.ageFrom ?? brief.ageTo);
    chips.push({ field: "ageFrom", label: `${a} yrs` });
  }
  if (brief.occasion) chips.push({ field: "occasion", label: cap(brief.occasion) });
  if (brief.category) chips.push({ field: "category", label: cap(brief.category) });
  if (brief.budget) {
    const b = brief.budget.replace(/^₹/, "");
    chips.push({ field: "budget", label: b.includes("–") ? `₹${b.replace("–", "–₹")}` : `Under ₹${b}` });
  }
  if (brief.likes) chips.push({ field: "likes", label: `Loves ${brief.likes}` });
  return chips;
}

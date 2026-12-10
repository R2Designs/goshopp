import { GIFT_OCCASIONS } from "./giftOccasions";

/**
 * Editorial copy for the /gifts/<slug> landing pages. Each page is written to answer the
 * question people type into Google or ask an AI assistant ("wedding gift ideas in India"),
 * so it carries a short list of named ideas, budget guidance and FAQs alongside the live picks.
 * Prices are rough Indian market ranges, not quotes.
 */
export interface GiftIdea {
  name: string;
  why: string;
  /** Search run by the idea's "See options" link. */
  query: string;
}

interface GiftEditorial {
  /** <title>, kept near 60 characters. */
  seoTitle: string;
  /** On-page h1. */
  title: string;
  description: string;
  intro: string;
  ideas: GiftIdea[];
  budgets: { under5k: string; mid: string; premium: string };
  advice: string;
  faqs: { q: string; a: string }[];
}

const EDITORIAL: Record<(typeof GIFT_OCCASIONS)[number]["slug"], GiftEditorial> = {
  wedding: {
    seoTitle: "Wedding Gift Ideas in India: Curated Luxury Picks",
    title: "Wedding gift ideas in India",
    description:
      "Curated wedding gift ideas for couples in India: coffee machines, statement lamps, décor and fragrance sets from premium Indian stores, with budget tips.",
    intro:
      "The best wedding gifts are things a couple will use together for years, not another set of glasses lost in a cupboard. These ideas lean towards well-made pieces for a new shared home, with picks from India’s premium and everyday stores side by side.",
    ideas: [
      {
        name: "An espresso or bean-to-cup coffee machine",
        why: "A daily ritual for two. Best for couples who already buy café coffee.",
        query: "espresso machine",
      },
      {
        name: "A statement table lamp",
        why: "Fits any home and any style. Brass, ceramic or marble bases feel special.",
        query: "designer table lamp",
      },
      {
        name: "A fragrance discovery or his-and-hers set",
        why: "Lets both partners try several scents without you guessing one.",
        query: "perfume gift set",
      },
      {
        name: "A design-led electric kettle",
        why: "Smeg, KitchenAid or De’Longhi kettles are used every day and look good on the counter.",
        query: "smeg kettle",
      },
      {
        name: "A decorative centrepiece or vase",
        why: "A lasting piece for the living room, easy to carry to the venue.",
        query: "decorative vase",
      },
      {
        name: "A coffee-table book",
        why: "On travel, design or food. Personal without being risky.",
        query: "coffee table book",
      },
    ],
    budgets: {
      under5k: "a coffee-table book, a fragrance discovery set or a small décor piece",
      mid: "a design-led kettle, a statement lamp or a premium fragrance set",
      premium: "a bean-to-cup coffee machine or a luxury décor piece from a designer label",
    },
    advice:
      "Choose something the couple can use together. A coffee machine makes sense if they already enjoy brewing at home and have counter space. If you know their interior style, consider a statement lamp or a decorative piece that fits the room. For fragrance, a discovery set lets both recipients try several scents.",
    faqs: [
      {
        q: "How much should I spend on a wedding gift in India?",
        a: "There is no fixed rule. Friends and colleagues often spend ₹2,000 to ₹5,000, close friends and family ₹5,000 to ₹15,000, and very close family more. Spend what feels right for the relationship; a thoughtful gift matters more than the price.",
      },
      {
        q: "Is it better to give cash or a gift at an Indian wedding?",
        a: "Both are common. Cash (often an amount ending in 1, like ₹1,101) is traditional and flexible. A gift is more personal and remembered longer. Many guests give a modest gift with a card, or check whether the couple has a registry.",
      },
      {
        q: "What wedding gifts should I avoid?",
        a: "Avoid very large items that are hard to carry home from the venue, strongly personal items like clothing in a guessed size, and anything that duplicates common gifts such as basic dinner sets.",
      },
    ],
  },
  housewarming: {
    seoTitle: "Housewarming Gift Ideas in India: Curated Picks",
    title: "Housewarming gift ideas in India",
    description:
      "Thoughtful housewarming gift ideas for a new home in India: table lamps, décor, kettles and coffee makers from premium and everyday stores.",
    intro:
      "A good housewarming gift helps a new home feel lived in. Think lighting, something for the kitchen counter, or a piece of décor that suits the host’s style. Below are ideas and live picks from Indian stores.",
    ideas: [
      {
        name: "A table or floor lamp",
        why: "Warm light changes a room more than almost anything else.",
        query: "table lamp",
      },
      {
        name: "A decorative bowl, vase or sculpture",
        why: "Easy to place, and a nice reminder of you in the new home.",
        query: "home decor showpiece",
      },
      {
        name: "A good electric kettle or tea set",
        why: "Every new kitchen needs one, and a well-made kettle lasts for years.",
        query: "electric kettle",
      },
      {
        name: "A pour-over or drip coffee set",
        why: "A small, stylish upgrade for a coffee-loving host.",
        query: "pour over coffee",
      },
      {
        name: "A scented candle or diffuser set",
        why: "A classic, low-risk way to make a home feel welcoming.",
        query: "scented candle gift set",
      },
    ],
    budgets: {
      under5k: "a scented candle set, a decorative bowl or a pour-over coffee set",
      mid: "a designer table lamp, a quality kettle or a tea set",
      premium: "a statement floor lamp or a design-led coffee machine",
    },
    advice:
      "Start with the room or routine the gift will serve. Check a table lamp’s height and footprint for a bedside table, or look for a compact kettle for a small kitchen. For decorative pieces, check the dimensions against the space and choose a finish you’ve seen in the recipient’s home.",
    faqs: [
      {
        q: "What is a good housewarming gift in India?",
        a: "Practical pieces with a touch of style work best: a lamp, a kettle or tea set, a decorative bowl or a candle set. Traditional choices like a brass diya or a plant are also welcome at a griha pravesh.",
      },
      {
        q: "How much should I spend on a housewarming gift?",
        a: "Most guests spend ₹1,500 to ₹5,000. Close family and friends often spend more, especially on lighting or kitchen appliances.",
      },
      {
        q: "What should I avoid giving as a housewarming gift?",
        a: "Avoid large furniture or wall art unless you know the host’s taste and space, and avoid sharp objects like knife sets, which some families consider unlucky as gifts.",
      },
    ],
  },
  "birthday-for-him": {
    seoTitle: "Birthday Gift Ideas for Him in India: Curated Picks",
    title: "Birthday gift ideas for him",
    description:
      "Curated birthday gift ideas for men in India: headphones, fragrances, sneakers, coffee gear and books, compared across premium and everyday stores.",
    intro:
      "The easiest way to get a birthday gift right is to upgrade something he already uses every day. These ideas cover tech, grooming, style and hobbies, with live picks from Indian stores.",
    ideas: [
      {
        name: "Noise-cancelling headphones",
        why: "For commutes, flights and focus time. Sony, Bose, JBL and Marshall are safe brands.",
        query: "noise cancelling headphones",
      },
      {
        name: "A signature fragrance",
        why: "Pick a scent family he already likes: fresh, woody or spicy.",
        query: "perfume for men",
      },
      {
        name: "Premium sneakers",
        why: "Great if you know his exact size in that brand.",
        query: "men sneakers",
      },
      {
        name: "Coffee gear for the home brewer",
        why: "A grinder, pour-over kettle or espresso machine, matched to how he brews.",
        query: "coffee gift",
      },
      {
        name: "A linen shirt",
        why: "Ideal for Indian summers and holidays; choose a relaxed fit if unsure.",
        query: "men linen shirt",
      },
      {
        name: "A book or boxed set",
        why: "By an author he loves, or a coffee-table book on a hobby.",
        query: "book box set",
      },
    ],
    budgets: {
      under5k: "a book box set, a linen shirt or wireless earbuds",
      mid: "noise-cancelling headphones, a designer fragrance or a pour-over coffee kit",
      premium: "flagship headphones, a luxury fragrance or an espresso machine",
    },
    advice:
      "Match the gift to something he does often. For travel or commuting, check headphone comfort, battery life and noise cancellation. For a coffee enthusiast, match the equipment to the way he already brews. If you’re choosing sneakers, confirm his size in that specific brand and check the exchange window.",
    faqs: [
      {
        q: "What is the best birthday gift for a man who has everything?",
        a: "Upgrade something he uses daily (headphones, a fragrance, coffee gear) or give an experience-led gift like a book on a hobby. Quality versions of everyday things are rarely unwelcome.",
      },
      {
        q: "What is a good birthday gift for him under ₹5,000?",
        a: "Wireless earbuds, a linen shirt, a boxed book set or a pour-over coffee kit all fit comfortably under ₹5,000 at Indian stores.",
      },
      {
        q: "Is perfume a good birthday gift for him?",
        a: "Yes, if you know the scent families he likes. If you are unsure, a discovery set or a gift set with a smaller bottle is a safer choice.",
      },
    ],
  },
  "birthday-for-her": {
    seoTitle: "Birthday Gift Ideas for Her in India: Curated Picks",
    title: "Birthday gift ideas for her",
    description:
      "Curated birthday gift ideas for women in India: premium fragrances, handbags, headphones, sneakers and books, compared across Indian stores.",
    intro:
      "A memorable birthday gift fits her routine and her taste. These ideas range from everyday luxuries to statement pieces, with live picks from India’s luxury, everyday and budget stores.",
    ideas: [
      {
        name: "A luxury fragrance or discovery set",
        why: "Choose a scent family she already wears, or a set to explore.",
        query: "perfume gift set for women",
      },
      {
        name: "An everyday handbag or tote",
        why: "Think about what she carries daily: laptop, essentials or evening only.",
        query: "handbag",
      },
      {
        name: "Wireless headphones or earbuds",
        why: "For travel, workouts or calls. Pick a colour she’ll love.",
        query: "wireless headphones",
      },
      {
        name: "Stylish sneakers",
        why: "A good choice if you know her size and style.",
        query: "women sneakers",
      },
      {
        name: "A linen shirt or co-ord",
        why: "Breathable, easy to style and right for Indian weather.",
        query: "women linen shirt",
      },
      {
        name: "A book by a favourite author",
        why: "Or a beautiful coffee-table book on art, travel or food.",
        query: "coffee table book",
      },
    ],
    budgets: {
      under5k: "a book, a linen shirt or a fragrance discovery set",
      mid: "a designer fragrance, wireless headphones or a quality everyday tote",
      premium: "a luxury handbag from Coach or Michael Kors, or a luxury fragrance",
    },
    advice:
      "For a handbag, think about what she carries every day and check the strap length, weight and closure. If you know the fragrances she wears, look for similar scent families. A discovery set gives her room to explore if you’re unsure.",
    faqs: [
      {
        q: "What is a good luxury birthday gift for her in India?",
        a: "A designer handbag, a luxury fragrance or premium headphones are popular choices. Tata CLiQ Luxury, Nykaa Luxe and AJIO Luxe stock many international brands.",
      },
      {
        q: "What can I gift her under ₹5,000?",
        a: "A fragrance discovery set, a linen shirt, a book or a pair of wireless earbuds all fit under ₹5,000 at Indian stores.",
      },
      {
        q: "How do I choose a perfume as a gift?",
        a: "Check what she already wears and pick something in the same family (floral, fresh, woody or gourmand). Eau de parfum lasts longer than eau de toilette in Indian heat.",
      },
    ],
  },
  anniversary: {
    seoTitle: "Anniversary Gift Ideas in India: Curated Luxury Picks",
    title: "Anniversary gift ideas in India",
    description:
      "Curated anniversary gift ideas for your partner or a couple in India: fragrances, handbags, coffee gear and home accents from premium stores.",
    intro:
      "Anniversary gifts work best when they connect to something you share: a morning ritual, a trip, a favourite scent. These ideas suit gifts for your partner and for a couple you love.",
    ideas: [
      {
        name: "A fragrance you both remember",
        why: "Or a his-and-hers pair of matching scents.",
        query: "perfume gift set",
      },
      {
        name: "A designer handbag or accessory",
        why: "A lasting gift that gets used every day.",
        query: "designer handbag",
      },
      {
        name: "A coffee machine for weekend mornings",
        why: "For couples who love slow breakfasts together.",
        query: "coffee machine",
      },
      {
        name: "A statement lamp or décor piece",
        why: "Something for the home you share.",
        query: "designer lamp",
      },
      {
        name: "A coffee-table book on a place you love",
        why: "A beautiful reminder of a trip or a dream destination.",
        query: "travel coffee table book",
      },
    ],
    budgets: {
      under5k: "a coffee-table book, a candle set or a fragrance discovery set",
      mid: "a designer fragrance, a statement lamp or a pour-over coffee kit",
      premium: "a designer handbag or a bean-to-cup coffee machine",
    },
    advice:
      "Choose a gift tied to a shared memory or ritual. Coffee gear can suit a couple who look forward to brewing together on weekends. For an individual gift, look at the fragrances or accessories the recipient already reaches for, then choose a size, style or scent they’re likely to use.",
    faqs: [
      {
        q: "What is a good anniversary gift for my wife or husband?",
        a: "A fragrance in a scent family they already love, a designer accessory, or something tied to a shared ritual like coffee gear. Add a handwritten note; it is often the part people keep.",
      },
      {
        q: "What anniversary gift should I give a couple?",
        a: "Choose something for their shared home: a statement lamp, a décor piece or a coffee machine. Avoid anything that only suits one of them.",
      },
      {
        q: "Are there traditional anniversary gifts by year?",
        a: "Yes. Common lists use paper for the first year, wood for the fifth, tin or aluminium for the tenth, silver for the twenty-fifth and gold for the fiftieth. They are a nice starting point, not a rule.",
      },
    ],
  },
  festive: {
    seoTitle: "Diwali & Festive Gift Ideas in India: Curated Picks",
    title: "Diwali and festive gift ideas",
    description:
      "Curated Diwali and festive gift ideas for family, friends, hosts and colleagues in India: décor, lighting, books and fragrance sets.",
    intro:
      "Festive gifting in India means many gifts at once: for hosts, family, friends and colleagues. These ideas look generous, travel well and suit most homes, with picks from Indian stores.",
    ideas: [
      {
        name: "Decorative lighting or a lamp",
        why: "Fits the festival of lights and stays useful all year.",
        query: "decorative lamp",
      },
      {
        name: "A décor piece or brass accent",
        why: "Easy for a host to place and traditional in feel.",
        query: "brass decor",
      },
      {
        name: "A fragrance or candle gift set",
        why: "Beautifully boxed and ready to give.",
        query: "fragrance gift set",
      },
      {
        name: "A tea set or premium kettle",
        why: "For families who host often during the season.",
        query: "tea set",
      },
      {
        name: "A boxed book set",
        why: "A thoughtful alternative to sweets and dry fruits.",
        query: "book box set",
      },
    ],
    budgets: {
      under5k: "a candle set, a brass accent, a boxed book set or a tea set",
      mid: "a designer lamp, a fragrance gift set or a premium kettle",
      premium: "a statement lighting piece or a luxury fragrance set",
    },
    advice:
      "For a festive visit, check packaging and delivery dates before choosing a gift. A compact décor piece is easier for a host to place than a large appliance. For family or close friends, use what you know about their routines, reading tastes or preferred fragrances to narrow the choice.",
    faqs: [
      {
        q: "What are good Diwali gifts besides sweets?",
        a: "Décor and lighting, brass accents, candle or fragrance gift sets, tea sets and boxed books are all popular alternatives that last longer than sweets.",
      },
      {
        q: "What Diwali gifts work for colleagues or clients?",
        a: "Choose neutral, well-packaged gifts: a candle set, a desk-friendly décor piece, a book or a tea set. Keep the value similar across a team.",
      },
      {
        q: "When should I order Diwali gifts online?",
        a: "Order one to two weeks before the festival. Delivery slows during festive sales, and quick-commerce stores like Blinkit or Zepto are useful for last-minute gifts in big cities.",
      },
    ],
  },
};

export const GIFT_GUIDES = GIFT_OCCASIONS.map((occasion) => ({
  ...occasion,
  ...EDITORIAL[occasion.slug],
  path: `/gifts/${occasion.slug}`,
}));

export type GiftGuide = (typeof GIFT_GUIDES)[number];

/** Hub-page FAQs for /gifts. */
export const GIFT_HUB_FAQS = [
  {
    q: "What is goshopp?",
    a: "goshopp is a free gift-finding and shopping search site for India. It brings together curated gift ideas by occasion and lets you compare products from luxury, everyday and budget Indian stores in one place. You buy on the store’s own website.",
  },
  {
    q: "How are the gift picks chosen?",
    a: "Each occasion page combines written gift ideas with picks from a curated luxury gift catalogue and live store listings, ranked for quality, brand and gift-readiness (for example boxed sets). Commissions never change the order.",
  },
  {
    q: "What is a good gift for someone who has everything?",
    a: "Upgrade something they use every day, such as headphones, a fragrance, a kettle or a lamp, or choose a beautiful coffee-table book on something they love.",
  },
  {
    q: "Can I find gifts under ₹5,000 on goshopp?",
    a: "Yes. Every occasion page has a budget section, and searches can be sorted to show budget picks first.",
  },
];

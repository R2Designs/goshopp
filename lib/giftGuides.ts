import { GIFT_OCCASIONS } from "./giftOccasions";

const EDITORIAL = {
  wedding: {
    title: "Luxury Wedding Gifts in India",
    description:
      "Find premium wedding gifts for couples, from coffee machines and statement lighting to fragrance gift sets.",
    advice:
      "Choose something the couple can use together. A coffee machine makes sense if they already enjoy brewing at home and have counter space. If you know their interior style, consider a statement lamp or a decorative piece that fits the room. For fragrance, a discovery set lets both recipients try several scents.",
  },
  housewarming: {
    title: "Luxury Housewarming Gifts in India",
    description:
      "Explore premium gifts for a new home, including table lamps, décor, kettles and coffee makers.",
    advice:
      "Start with the room or routine the gift will serve. Check a table lamp’s height and footprint for a bedside table, or look for a compact kettle for a small kitchen. For decorative pieces, check the dimensions against the space and choose a finish you’ve seen in the recipient’s home.",
  },
  "birthday-for-him": {
    title: "Luxury Birthday Gifts for Him in India",
    description: "Browse premium headphones, fragrances, sneakers, coffee gear and books for his birthday.",
    advice:
      "Match the gift to something he does often. For travel or commuting, check headphone comfort, battery life and noise cancellation. For a coffee enthusiast, match the equipment to the way he already brews. If you’re choosing sneakers, confirm his size in that specific brand and check the exchange window.",
  },
  "birthday-for-her": {
    title: "Luxury Birthday Gifts for Her in India",
    description:
      "Shop curated birthday ideas for her, including premium fragrances, handbags, headphones and books.",
    advice:
      "For a handbag, think about what she carries every day and check the strap length, weight and closure. If you know the fragrances she wears, look for similar scent families. A discovery set gives her room to explore if you’re unsure.",
  },
  anniversary: {
    title: "Luxury Anniversary Gifts in India",
    description:
      "Find high-end anniversary gifts, from fragrances and handbags to coffee gear and home accents.",
    advice:
      "Choose a gift tied to a shared memory or ritual. Coffee gear can suit a couple who look forward to brewing together on weekends. For an individual gift, look at the fragrances or accessories the recipient already reaches for, then choose a size, style or scent they’re likely to use.",
  },
  festive: {
    title: "Luxury Festive Gifts in India",
    description:
      "Explore premium festive gifts for hosts, friends and family, including décor, lighting, books and fragrance sets.",
    advice:
      "For a festive visit, check packaging and delivery dates before choosing a gift. A compact décor piece is easier for a host to place than a large appliance. For family or close friends, use what you know about their routines, reading tastes or preferred fragrances to narrow the choice.",
  },
};

export const GIFT_GUIDES = GIFT_OCCASIONS.map((occasion) => ({
  ...occasion,
  ...EDITORIAL[occasion.slug],
  path: `/gifts/${occasion.slug}`,
}));

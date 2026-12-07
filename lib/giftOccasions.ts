import { normalize } from "./matching";
import type { Category } from "./retailers";
import type { Product } from "./types";

type GiftOccasion = {
  slug: string;
  label: string;
  query: string;
  aliases: readonly string[];
  categories: readonly Category[];
  setOnly?: readonly Category[];
  recipient?: "him" | "her";
};

export const GIFT_OCCASIONS = [
  {
    slug: "wedding",
    label: "Weddings",
    query: "Wedding gifts",
    aliases: ["wedding", "weddings", "wedding gift", "gifts for weddings"],
    categories: ["home-decor", "coffee-maker", "table-lamp", "kettle", "perfume"],
    setOnly: ["perfume"],
  },
  {
    slug: "housewarming",
    label: "Housewarming",
    query: "Housewarming gifts",
    aliases: ["housewarming", "house warming", "house warming gifts", "new home gifts"],
    categories: ["table-lamp", "home-decor", "kettle", "coffee-maker"],
  },
  {
    slug: "birthday-for-him",
    label: "Birthday for him",
    query: "Birthday gifts for him",
    aliases: ["birthday for him", "birthday gift for him", "birthday gifts for men"],
    categories: ["headphones", "perfume", "sneakers", "coffee-maker", "book", "linen-shirt"],
    recipient: "him",
  },
  {
    slug: "birthday-for-her",
    label: "Birthday for her",
    query: "Birthday gifts for her",
    aliases: ["birthday for her", "birthday gift for her", "birthday gifts for women"],
    categories: ["perfume", "handbag", "book", "headphones", "sneakers", "linen-shirt"],
    recipient: "her",
  },
  {
    slug: "anniversary",
    label: "Anniversary",
    query: "Anniversary gifts",
    aliases: ["anniversary", "anniversary gift"],
    categories: ["perfume", "home-decor", "handbag", "coffee-maker", "table-lamp"],
  },
  {
    slug: "festive",
    label: "Festive gifts",
    query: "Festive gifts",
    aliases: ["festive gift", "festive gifting", "diwali gifts", "diwali gift"],
    categories: ["home-decor", "coffee-maker", "book", "perfume", "table-lamp"],
  },
] as const satisfies readonly GiftOccasion[];

export function findGiftOccasion(query: string): GiftOccasion | undefined {
  const text = normalize(query);
  return GIFT_OCCASIONS.find((occasion) =>
    [occasion.query, ...occasion.aliases].some((name) => normalize(name) === text),
  );
}

const GIFT_SET =
  /\b(?:gift (?:set|box|pack|bundle)|discovery (?:set|collection)|box(?:ed)? set|duo|hamper|bundle|set of (?:[2-9]|[1-9][0-9]+|two|three|four))\b/;
const RECIPIENT_CATEGORIES = new Set<Category>(["perfume", "sneakers", "linen-shirt", "handbag"]);
const FOR_HIM = /\b(?:men|mens|male|man|homme|for him)\b/;
const FOR_HER = /\b(?:women|womens|woman|female|ladies|femme|for her)\b/;

export function giftsForOccasion(occasion: GiftOccasion, catalogue: readonly Product[]): Product[] {
  return catalogue.flatMap((product) => {
    const category = product.category as Category;
    const priority = occasion.categories.indexOf(category);
    if (product.placeholder || priority < 0) return [];

    const title = normalize(product.title);
    const isSet = GIFT_SET.test(title);
    if (occasion.setOnly?.includes(category) && !isSet) return [];

    if (occasion.recipient && RECIPIENT_CATEGORIES.has(category) && !/\bunisex\b/.test(title)) {
      const forHim = FOR_HIM.test(title);
      const forHer = FOR_HER.test(title);
      if (
        (occasion.recipient === "him" && forHer && !forHim) ||
        (occasion.recipient === "her" && forHim && !forHer)
      )
        return [];
    }

    // Blend the catalogue's score with category preference and explicit gift sets.
    const categoryScore = 1 - priority / occasion.categories.length;
    const curatedScore = 0.65 * (product.curatedScore ?? 0) + 0.2 * categoryScore + (isSet ? 0.15 : 0);
    return [{ ...product, curatedScore }];
  });
}

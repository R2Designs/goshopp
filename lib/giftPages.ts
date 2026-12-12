/**
 * Crawlable gift-idea pages built from the homepage gift finder:
 *   /gifts/for/<who>             e.g. /gifts/for/grandfather
 *   /gifts/for/<who>/<occasion>  e.g. /gifts/for/sister/rakhi
 *
 * Every recognised recipient and occasion pair renders (so a link shared
 * from the finder always works), but only sensible pairs are listed in the
 * sitemap and linked between pages, so search engines see a focused set.
 */
import { OCCASIONS, RELATIONS, type GiftBrief, type Occasion, type Relation } from "./giftBrief";

/** Pronoun-ish or self recipients that make poor landing pages. */
const UNLISTED_WHO = new Set(["him", "her", "myself"]);

export const PAGE_RELATIONS: readonly Relation[] = RELATIONS.filter((r) => !UNLISTED_WHO.has(r.id));

const PARTNERS = ["husband", "wife", "boyfriend", "girlfriend", "partner"];
const SIBLINGS_FRIENDS = ["brother", "sister", "cousin", "best-friend", "friend"];
const ELDERS = ["grandfather", "grandmother", "grandparents", "father", "mother", "parents", "father-in-law", "mother-in-law", "uncle", "aunt"];
const WORK = ["boss", "colleague", "client"];

/** Occasions worth a page for each recipient (birthday and Diwali suit everyone). */
const OCCASIONS_FOR: Record<string, readonly string[]> = {
  anniversary: [...PARTNERS, "parents", "grandparents", "couple"],
  wedding: ["couple", ...SIBLINGS_FRIENDS, "colleague", "boss", "nephew", "niece"],
  engagement: ["couple", ...SIBLINGS_FRIENDS, "colleague"],
  housewarming: [...SIBLINGS_FRIENDS, "parents", "colleague", "boss", "neighbour", "couple", "uncle", "aunt"],
  rakhi: ["brother", "sister", "cousin"],
  valentines: PARTNERS,
  "mothers-day": ["mother", "grandmother", "mother-in-law", "wife"],
  "fathers-day": ["father", "grandfather", "father-in-law", "husband"],
  retirement: [...ELDERS, ...WORK, "teacher"],
  "new-job": [...SIBLINGS_FRIENDS, ...PARTNERS, "son", "daughter", "colleague"],
  farewell: [...WORK, "teacher", "friend", "best-friend"],
  graduation: ["son", "daughter", "nephew", "niece", "brother", "sister", "cousin", "friend"],
  "thank-you": [...WORK, "teacher", "neighbour"],
  baby: ["couple", "brother", "sister", "friend", "best-friend", "colleague", "cousin"],
};

export function relationBySlug(slug: string): Relation | undefined {
  return RELATIONS.find((r) => r.id === slug);
}

export function occasionBySlug(slug: string): Occasion | undefined {
  return OCCASIONS.find((o) => o.id === slug);
}

/** Occasions listed for a recipient: birthday and Diwali, plus the ones that suit them. */
export function occasionsFor(who: string): Occasion[] {
  return OCCASIONS.filter(
    (o) => o.id === "birthday" || o.id === "diwali" || (OCCASIONS_FOR[o.id] ?? []).includes(who),
  );
}

/** Recipients listed for an occasion. */
export function relationsFor(occasion: string): Relation[] {
  if (occasion === "birthday" || occasion === "diwali") return [...PAGE_RELATIONS];
  const ids = OCCASIONS_FOR[occasion] ?? [];
  return PAGE_RELATIONS.filter((r) => ids.includes(r.id));
}

export function isListedPair(who: string, occasion: string): boolean {
  return occasionsFor(who).some((o) => o.id === occasion);
}

/** Every listed page path, for the sitemap and static generation. */
export function giftPagePaths(): { who: string; occasion?: string }[] {
  return PAGE_RELATIONS.flatMap((r) => [
    { who: r.id },
    ...occasionsFor(r.id).map((o) => ({ who: r.id, occasion: o.id })),
  ]);
}

export function giftPagePath(who: string, occasion?: string): string {
  return occasion ? `/gifts/for/${who}/${occasion}` : `/gifts/for/${who}`;
}

/** The gift finder brief a page stands for. */
export function pageBrief(r: Relation, o?: Occasion): GiftBrief {
  return { who: r.label, ...(o ? { occasion: o.label } : {}) };
}

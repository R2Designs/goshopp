import { notFound } from "next/navigation";
import { cache } from "react";
import type { Metadata } from "next";
import { giftPageDescription, giftPageTitle } from "@/components/GiftIdeasPage";
import { findGifts } from "./giftFinder";
import { giftPagePath, isListedPair, occasionBySlug, pageBrief, relationBySlug } from "./giftPages";
import { MOCK_PRODUCTS } from "./mockData";
import { rememberProducts } from "./productStore";

/** Resolve /gifts/for/<who>[/<occasion>] to its relation, occasion and gift ideas, or 404. */
export const loadGiftPage = cache((who: string, occasionSlug?: string) => {
  const relation = relationBySlug(who);
  const occasion = occasionSlug ? occasionBySlug(occasionSlug) : undefined;
  if (!relation || (occasionSlug && !occasion)) notFound();
  const result = findGifts(pageBrief(relation, occasion), MOCK_PRODUCTS);
  // So /go/<id> can find these products on this instance.
  rememberProducts(result.sections.flatMap((s) => s.products));
  return { relation, occasion, result };
});

export function giftPageMetadata(who: string, occasionSlug?: string): Metadata {
  const { relation, occasion, result } = loadGiftPage(who, occasionSlug);
  const title = giftPageTitle(relation, occasion);
  const description = giftPageDescription(relation, occasion, result);
  const path = giftPagePath(relation.id, occasion?.id);
  // Off-list pairs still render for shared links, but stay out of the index.
  const listed = !occasion || isListedPair(relation.id, occasion.id);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path },
    ...(listed ? {} : { robots: { index: false, follow: true } }),
  };
}

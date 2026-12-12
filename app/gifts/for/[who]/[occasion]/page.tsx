import type { Metadata } from "next";
import { GiftIdeasPage } from "@/components/GiftIdeasPage";
import { loadGiftPage, giftPageMetadata } from "@/lib/giftPageData";
import { giftPagePaths } from "@/lib/giftPages";

export const revalidate = 86400;

export function generateStaticParams() {
  return giftPagePaths().flatMap((p) => (p.occasion ? [{ who: p.who, occasion: p.occasion }] : []));
}

type Props = { params: Promise<{ who: string; occasion: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { who, occasion } = await params;
  return giftPageMetadata(who, occasion);
}

/** Gift ideas for one recipient and occasion, e.g. /gifts/for/sister/rakhi. */
export default async function GiftsForOccasionPage({ params }: Props) {
  const { who, occasion } = await params;
  const page = loadGiftPage(who, occasion);
  return <GiftIdeasPage relation={page.relation} occasion={page.occasion} result={page.result} />;
}

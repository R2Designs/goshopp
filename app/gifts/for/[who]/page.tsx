import type { Metadata } from "next";
import { GiftIdeasPage } from "@/components/GiftIdeasPage";
import { loadGiftPage, giftPageMetadata } from "@/lib/giftPageData";
import { PAGE_RELATIONS } from "@/lib/giftPages";

export const revalidate = 86400;

export function generateStaticParams() {
  return PAGE_RELATIONS.map((r) => ({ who: r.id }));
}

type Props = { params: Promise<{ who: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return giftPageMetadata((await params).who);
}

/** Gift ideas for one recipient, e.g. /gifts/for/grandfather. */
export default async function GiftsForPage({ params }: Props) {
  const { relation, result } = loadGiftPage((await params).who);
  return <GiftIdeasPage relation={relation} result={result} />;
}

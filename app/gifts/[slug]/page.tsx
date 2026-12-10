import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { PageFrame } from "@/components/PageFrame";
import { ProductGrid } from "@/components/ProductGrid";
import { GIFT_GUIDES } from "@/lib/giftGuides";
import { getAmazonGiftPicks, getGuidePicks } from "@/lib/guidePicks";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return GIFT_GUIDES.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

async function getGiftGuide({ params }: Props) {
  const { slug } = await params;
  const guide = GIFT_GUIDES.find((entry) => entry.slug === slug);
  if (!guide) notFound();
  return guide;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, description, path } = await getGiftGuide(props);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path },
  };
}

export default async function GiftGuidePage(props: Props) {
  const guide = await getGiftGuide(props);
  const [sections, amazonPicks] = await Promise.all([
    getGuidePicks(guide.query),
    getAmazonGiftPicks(guide.query),
  ]);
  const picks = sections.find((section) => section.id === "premium")?.products ?? [];
  const searchUrl = `/search?q=${encodeURIComponent(guide.query)}&mode=unique`;

  return (
    <PageFrame>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "goshopp", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Luxury gifts", item: `${SITE_URL}/gifts` },
            { "@type": "ListItem", position: 3, name: guide.label, item: `${SITE_URL}${guide.path}` },
          ],
        }}
      />
      <section className="border-line relative rounded-[28px] border bg-white p-6 shadow-[0_16px_48px_-20px_rgba(0,0,0,0.2)] sm:p-9">
        <Link href="/gifts" className="text-muted-ink text-sm underline-offset-4 hover:underline">
          Luxury gifts
        </Link>
        <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
          {guide.title}
        </h1>
        <p className="text-muted-ink mt-4 max-w-3xl leading-relaxed">{guide.description}</p>
        <Link
          href={searchUrl}
          className="bg-primary mt-6 inline-flex rounded-full px-5 py-3 text-sm font-semibold text-white"
        >
          Browse more premium gifts
        </Link>
      </section>
      {picks.length > 0 && (
        <section className="mt-10" aria-labelledby="premium-picks">
          <h2 id="premium-picks" className="mb-5 text-2xl font-bold">
            Premium picks
          </h2>
          <ProductGrid products={picks} query={guide.query} layoutScope={guide.slug} />
        </section>
      )}
      {amazonPicks.length > 0 && (
        <section className="mt-10" aria-labelledby="amazon-picks">
          <h2 id="amazon-picks" className="mb-5 text-2xl font-bold">
            Thoughtful finds on Amazon
          </h2>
          <ProductGrid products={amazonPicks} query={guide.query} layoutScope={`${guide.slug}-amazon`} />
        </section>
      )}
      <section className="mt-10 max-w-3xl">
        <h2 className="text-2xl font-bold">How to choose</h2>
        <p className="text-muted-ink mt-3 leading-relaxed">{guide.advice}</p>
      </section>
    </PageFrame>
  );
}

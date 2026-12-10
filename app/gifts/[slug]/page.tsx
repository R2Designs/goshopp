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
  const { seoTitle, description, path } = await getGiftGuide(props);
  return {
    title: { absolute: `${seoTitle} · goshopp` },
    description,
    alternates: { canonical: path },
    openGraph: { title: seoTitle, description, url: path, type: "article" },
  };
}

function searchHref(q: string) {
  return `/search?q=${encodeURIComponent(q)}`;
}

export default async function GiftGuidePage(props: Props) {
  const guide = await getGiftGuide(props);
  const [sections, amazonPicks] = await Promise.all([
    getGuidePicks(guide.query),
    getAmazonGiftPicks(guide.query),
  ]);
  const picks = sections.find((section) => section.id === "premium")?.products ?? [];
  const searchUrl = `/search?q=${encodeURIComponent(guide.query)}&mode=unique`;
  const url = `${SITE_URL}${guide.path}`;
  const others = GIFT_GUIDES.filter((g) => g.slug !== guide.slug);

  return (
    <PageFrame>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "goshopp", item: `${SITE_URL}/` },
                { "@type": "ListItem", position: 2, name: "Gift ideas", item: `${SITE_URL}/gifts` },
                { "@type": "ListItem", position: 3, name: guide.label, item: url },
              ],
            },
            {
              "@type": "CollectionPage",
              "@id": `${url}#webpage`,
              url,
              name: guide.seoTitle,
              headline: guide.title,
              description: guide.description,
              inLanguage: "en-IN",
              isPartOf: { "@id": `${SITE_URL}/#website` },
              about: { "@type": "Thing", name: guide.query },
              audience: { "@type": "Audience", geographicArea: { "@type": "Country", name: "India" } },
              mainEntity: { "@id": `${url}#ideas` },
            },
            {
              // Editorial gift ideas only. Store products (Amazon especially) stay out of structured data.
              "@type": "ItemList",
              "@id": `${url}#ideas`,
              name: guide.title,
              numberOfItems: guide.ideas.length,
              itemListElement: guide.ideas.map((idea, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: idea.name,
                description: idea.why,
                url: `${url}#idea-${i + 1}`,
              })),
            },
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: guide.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ],
        }}
      />
      <section className="border-line relative rounded-[28px] border bg-white p-6 shadow-[0_16px_48px_-20px_rgba(0,0,0,0.2)] sm:p-9">
        <Link href="/gifts" className="text-muted-ink text-sm underline-offset-4 hover:underline">
          Gift ideas
        </Link>
        <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
          {guide.title}
        </h1>
        <p className="text-muted-ink mt-4 max-w-3xl leading-relaxed">{guide.intro}</p>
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
      <div className="mx-auto mt-14 max-w-3xl pb-6">
        <section aria-labelledby="ideas">
          <h2 id="ideas" className="text-2xl font-bold tracking-tight sm:text-3xl">
            {guide.ideas.length} {guide.label.toLowerCase()} gift ideas we like
          </h2>
          <ol className="mt-6 space-y-5">
            {guide.ideas.map((idea, i) => (
              <li key={idea.name} id={`idea-${i + 1}`} className="scroll-mt-28">
                <p className="text-lg font-semibold">
                  {i + 1}. {idea.name}
                </p>
                <p className="text-muted-ink mt-1 leading-relaxed">
                  {idea.why}{" "}
                  <Link href={searchHref(idea.query)} className="text-ink underline underline-offset-4">
                    See options
                  </Link>
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="budget" className="mt-14">
          <h2 id="budget" className="text-2xl font-bold tracking-tight sm:text-3xl">
            Gift ideas by budget
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {(
              [
                ["Under ₹5,000", guide.budgets.under5k, "var(--pistache)"],
                ["₹5,000 to ₹15,000", guide.budgets.mid, "var(--bleu-poudre)"],
                ["₹15,000 and up", guide.budgets.premium, "var(--lavande)"],
              ] as const
            ).map(([label, text, tint]) => (
              <li key={label} className="rounded-2xl p-5" style={{ background: tint }}>
                <p className="font-semibold">{label}</p>
                <p className="text-ink/80 mt-1.5 text-sm leading-relaxed">Try {text}.</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="choose" className="mt-14">
          <h2 id="choose" className="text-2xl font-bold tracking-tight sm:text-3xl">
            How to choose
          </h2>
          <p className="text-muted-ink mt-3 leading-relaxed">{guide.advice}</p>
        </section>

        <section aria-labelledby="faq" className="mt-14">
          <h2 id="faq" className="text-2xl font-bold tracking-tight sm:text-3xl">
            Questions people ask
          </h2>
          <div className="mt-6 space-y-3">
            {guide.faqs.map((f) => (
              <details key={f.q} className="border-line group rounded-2xl border bg-white p-5">
                <summary className="cursor-pointer list-none font-semibold">
                  {f.q}
                  <span
                    aria-hidden
                    className="text-muted-ink float-right transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="text-muted-ink mt-3 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="more" className="mt-14">
          <h2 id="more" className="text-2xl font-bold tracking-tight">
            More gift ideas
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((g) => (
              <li key={g.slug}>
                <Link
                  href={g.path}
                  className="bg-soft hover:bg-line inline-block rounded-full px-4 py-2 text-sm font-semibold"
                >
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <p className="text-muted-ink mt-14 text-sm">
          goshopp may earn a commission when you buy through links on this page. It never changes the order
          you see or the price you pay.{" "}
          <Link href="/about" className="underline underline-offset-4">
            How goshopp works
          </Link>
        </p>
      </div>
    </PageFrame>
  );
}

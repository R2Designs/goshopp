import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageFrame } from "@/components/PageFrame";
import { ProductGrid } from "@/components/ProductGrid";
import { CATEGORY_ICONS } from "@/lib/categories";
import { briefToParams, type Occasion, type Relation } from "@/lib/giftBrief";
import type { GiftFinderResult } from "@/lib/giftFinder";
import { giftPagePath, occasionsFor, relationsFor } from "@/lib/giftPages";
import { getRetailer } from "@/lib/retailers";
import { hidesPrice } from "@/lib/sampleListing";
import { SITE_URL } from "@/lib/site";

/** "your grandfather", "the couple", "your best friend". */
export function recipientPhrase(r: Relation): string {
  return r.id === "couple" ? "the couple" : `your ${r.label}`;
}

/** Page title: "Birthday gift ideas for your grandfather". */
export function giftPageTitle(r: Relation, o?: Occasion): string {
  return o ? `${o.label} gift ideas for ${recipientPhrase(r)}` : `Gift ideas for ${recipientPhrase(r)}`;
}

export function giftPageDescription(r: Relation, o: Occasion | undefined, result: GiftFinderResult): string {
  const ideas = result.sections.slice(0, 4).map((s) => s.label.toLowerCase());
  const list = ideas.length > 1 ? `${ideas.slice(0, -1).join(", ")} and ${ideas.at(-1)}` : (ideas[0] ?? "gifts");
  return `${giftPageTitle(r, o)} in India: ${list}, picked from top Indian stores with prices compared. Tell goshopp's gift finder more to narrow it down.`;
}

/** Plain-language questions and answers, also published as FAQPage data. */
function faqsFor(r: Relation, o: Occasion | undefined, result: GiftFinderResult) {
  const who = recipientPhrase(r);
  const top = result.sections.slice(0, 3);
  const what = o ? `a good ${o.label.toLowerCase()} gift for ${who}` : `a good gift for ${who}`;
  const faqs = [
    {
      q: `What is ${what}?`,
      a: top.length
        ? `Good picks are ${top.map((s) => `${s.label.toLowerCase()} (${s.reason.replace(/\.$/, "").toLowerCase()})`).join("; ")}. goshopp lists options across budgets from Indian stores below.`
        : `Start with what they love and your budget. goshopp's gift finder suggests ideas once you describe them.`,
    },
    {
      q: `How do I find the perfect gift for ${who}?`,
      a: `Describe them on goshopp in a sentence, for example their age, what they love and your budget. The gift finder turns that into categories that suit them and products that fit the budget, compared across Indian stores.`,
    },
  ];
  const cheapest = Math.min(...result.sections.flatMap((s) => s.products.map((p) => p.price)).filter((n) => n > 0));
  if (Number.isFinite(cheapest)) {
    faqs.push({
      q: `How much should I spend on ${o ? `a ${o.label.toLowerCase()} gift` : "a gift"} for ${who}?`,
      a: `Ideas here start at about ₹${cheapest.toLocaleString("en-IN")}. Add a budget in the gift finder ("under ₹2,000") and every suggestion will fit it.`,
    });
  }
  return faqs;
}

/**
 * A crawlable gift-idea page (/gifts/for/<who>[/<occasion>]) rendered on the
 * server from the same engine as the homepage gift finder, with breadcrumbs,
 * an FAQ and structured data so search engines and AI answer engines can
 * read and cite it.
 */
export function GiftIdeasPage({
  relation: r,
  occasion: o,
  result,
}: {
  relation: Relation;
  occasion?: Occasion;
  result: GiftFinderResult;
}) {
  const title = giftPageTitle(r, o);
  const path = giftPagePath(r.id, o?.id);
  const url = `${SITE_URL}${path}`;
  const faqs = faqsFor(r, o, result);
  const finderHref = `/?${briefToParams({ who: r.label, ...(o ? { occasion: o.label } : {}) }).toString()}`;
  // Only real store listings go into structured data; sample items and Amazon prices that
  // didn't come live from its API are never described as offers (Associates rules).
  const listed = result.sections.flatMap((s) => s.products).filter((p) => !p.placeholder && !hidesPrice(p));
  const moreOccasions = occasionsFor(r.id).filter((x) => x.id !== o?.id);
  const moreRecipients = o ? relationsFor(o.id).filter((x) => x.id !== r.id) : [];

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
                { "@type": "ListItem", position: 2, name: `Gifts for ${r.label}`, item: `${SITE_URL}${giftPagePath(r.id)}` },
                ...(o ? [{ "@type": "ListItem", position: 3, name: o.label, item: url }] : []),
              ],
            },
            {
              "@type": "WebPage",
              "@id": `${url}#webpage`,
              url,
              name: title,
              description: giftPageDescription(r, o, result),
              inLanguage: "en-IN",
              isPartOf: { "@id": `${SITE_URL}/#website` },
              about: { "@type": "Thing", name: title },
              audience: { "@type": "Audience", geographicArea: { "@type": "Country", name: "India" } },
              hasPart: result.sections.map((s) => ({
                "@type": "WebPageElement",
                name: s.label,
                description: s.reason,
                url: `${url}#ideas-${s.category}`,
              })),
            },
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
            ...(listed.length
              ? [
                  {
                    "@type": "ItemList",
                    "@id": `${url}#picks`,
                    name: title,
                    numberOfItems: listed.length,
                    itemListElement: listed.map((p, i) => ({
                      "@type": "ListItem",
                      position: i + 1,
                      item: {
                        "@type": "Product",
                        name: p.title,
                        ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}),
                        image: p.imageUrl,
                        offers: {
                          "@type": "Offer",
                          price: p.price,
                          priceCurrency: "INR",
                          url: p.productUrl,
                          seller: { "@type": "Organization", name: getRetailer(p.retailerId)?.name },
                        },
                      },
                    })),
                  },
                ]
              : []),
          ],
        }}
      />

      <section className="border-line relative z-10 rounded-[28px] border bg-white p-6 shadow-[0_16px_48px_-20px_rgba(0,0,0,0.2)] sm:p-9">
        <nav aria-label="Breadcrumb" className="text-muted-ink text-sm">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-ink underline-offset-4 hover:underline">
                goshopp
              </Link>
            </li>
            <li aria-hidden>/</li>
            {o ? (
              <>
                <li>
                  <Link href={giftPagePath(r.id)} className="hover:text-ink underline-offset-4 hover:underline">
                    Gifts for {r.label}
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-ink font-semibold">
                  {o.label}
                </li>
              </>
            ) : (
              <li aria-current="page" className="text-ink font-semibold">
                Gifts for {r.label}
              </li>
            )}
          </ol>
        </nav>
        <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        <p className="text-muted-ink mt-4 max-w-3xl leading-relaxed">
          {result.sections.length} ideas that suit {recipientPhrase(r)}
          {o ? ` for ${o.phrase}` : ""}, each with picks from India’s favourite stores. Want it closer to
          them? Add their age, what they love and your budget in the gift finder.
        </p>
        <Link
          href={finderHref}
          className="goshopp-button mt-6 inline-flex rounded-full px-5 py-3 text-sm font-semibold"
        >
          Personalise in the gift finder
        </Link>
        {result.sections.length > 1 && (
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Ideas on this page">
            {result.sections.map((s) => (
              <li key={s.category}>
                <a
                  href={`#ideas-${s.category}`}
                  className="bg-soft hover:bg-line inline-flex rounded-full px-3.5 py-1.5 text-sm font-semibold"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      {result.sections.map((s, i) => (
        <section
          key={s.category}
          id={`ideas-${s.category}`}
          aria-labelledby={`ideas-${s.category}-title`}
          className="border-line scroll-mt-28 border-t pt-8 pb-10 first-of-type:mt-10"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div className="flex min-w-0 items-start gap-3.5">
              <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl" style={{ background: s.tint }}>
                <svg
                  viewBox="0 0 24 24"
                  className="text-ink h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  dangerouslySetInnerHTML={{ __html: CATEGORY_ICONS[s.category] }}
                />
              </span>
              <div className="min-w-0">
                <h2 id={`ideas-${s.category}-title`} className="text-xl font-bold tracking-tight sm:text-2xl">
                  {s.label}
                </h2>
                <p className="text-muted-ink mt-0.5 text-sm">{s.reason}</p>
              </div>
            </div>
            <Link
              href={`/search?q=${encodeURIComponent(s.query)}`}
              className="text-ink shrink-0 text-sm font-semibold underline underline-offset-4"
            >
              See all {s.total} {s.label.toLowerCase()}
            </Link>
          </div>
          <ProductGrid
            products={s.products}
            query={`gift-page:${s.query}`}
            layoutScope={`ideas-${s.category}`}
            priorityFirst={i === 0}
          />
        </section>
      ))}

      <section aria-labelledby="faq-title" className="border-line border-t pt-10 pb-6">
        <h2 id="faq-title" className="text-2xl font-bold tracking-tight">
          Questions people ask
        </h2>
        <dl className="mt-6 grid gap-6 md:grid-cols-2">
          {faqs.map((f) => (
            <div key={f.q} className="bg-soft rounded-3xl p-6">
              <dt className="font-semibold">{f.q}</dt>
              <dd className="text-muted-ink mt-2 leading-relaxed">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <nav aria-label="More gift ideas" className="border-line mt-6 border-t pt-10 pb-16">
        {moreOccasions.length > 0 && (
          <>
            <h2 className="text-lg font-bold">More gift ideas for {recipientPhrase(r)}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {moreOccasions.map((x) => (
                <li key={x.id}>
                  <Link
                    href={giftPagePath(r.id, x.id)}
                    className="border-line hover:bg-soft inline-flex rounded-full border px-3.5 py-1.5 text-sm"
                  >
                    {x.label} gifts for {r.label}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        {o && moreRecipients.length > 0 && (
          <>
            <h2 className="mt-8 text-lg font-bold">{o.label} gifts for others</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {moreRecipients.map((x) => (
                <li key={x.id}>
                  <Link
                    href={giftPagePath(x.id, o.id)}
                    className="border-line hover:bg-soft inline-flex rounded-full border px-3.5 py-1.5 text-sm"
                  >
                    {o.label} gifts for {recipientPhrase(x)}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </nav>
    </PageFrame>
  );
}

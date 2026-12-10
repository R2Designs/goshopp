import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageFrame } from "@/components/PageFrame";
import { GIFT_GUIDES, GIFT_HUB_FAQS } from "@/lib/giftGuides";
import { SITE_URL } from "@/lib/site";

const seoTitle = "Gift Ideas in India: Curated Luxury Gifts for Every Occasion";
const title = "Gift ideas for every occasion";
const description =
  "Curated gift ideas in India for weddings, housewarmings, birthdays, anniversaries and Diwali. Thoughtful luxury and everyday picks from Indian stores, with budget tips.";

export const metadata: Metadata = {
  title: { absolute: `${seoTitle} · goshopp` },
  description,
  alternates: { canonical: "/gifts" },
  openGraph: { title: seoTitle, description, url: "/gifts" },
};

export default function GiftsPage() {
  const url = `${SITE_URL}/gifts`;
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
                { "@type": "ListItem", position: 2, name: "Gift ideas", item: url },
              ],
            },
            {
              "@type": "CollectionPage",
              "@id": `${url}#webpage`,
              url,
              name: seoTitle,
              description,
              inLanguage: "en-IN",
              isPartOf: { "@id": `${SITE_URL}/#website` },
              audience: { "@type": "Audience", geographicArea: { "@type": "Country", name: "India" } },
              mainEntity: { "@id": `${url}#occasions` },
            },
            {
              "@type": "ItemList",
              "@id": `${url}#occasions`,
              name: "Gift ideas by occasion",
              itemListElement: GIFT_GUIDES.map((g, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: g.title,
                url: `${SITE_URL}${g.path}`,
              })),
            },
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: GIFT_HUB_FAQS.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ],
        }}
      />
      <section className="border-line relative rounded-[28px] border bg-white p-6 shadow-[0_16px_48px_-20px_rgba(0,0,0,0.2)] sm:p-9">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        <p className="text-muted-ink mt-4 max-w-3xl leading-relaxed">
          Not sure what to give? goshopp gathers curated gift ideas for every Indian occasion in one place,
          with thoughtful picks from luxury, everyday and budget stores side by side. Pick an occasion to see
          our ideas, budget tips and live picks.
        </p>
      </section>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GIFT_GUIDES.map((guide) => (
          <li key={guide.slug}>
            <Link
              href={guide.path}
              className="border-line hover:bg-soft block h-full rounded-3xl border bg-white p-6"
            >
              <h2 className="text-lg font-semibold">{guide.title}</h2>
              <p className="text-muted-ink mt-2 text-sm leading-relaxed">{guide.description}</p>
              <p className="text-muted-ink mt-3 text-sm">
                Ideas include{" "}
                {guide.ideas
                  .slice(0, 3)
                  .map((idea) => idea.name.replace(/^(An?|The) /, "").toLowerCase())
                  .join(", ")}{" "}
                and more.
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="faq" className="mx-auto mt-14 max-w-3xl pb-6">
        <h2 id="faq" className="text-2xl font-bold tracking-tight sm:text-3xl">
          Questions people ask
        </h2>
        <div className="mt-6 space-y-3">
          {GIFT_HUB_FAQS.map((f) => (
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
    </PageFrame>
  );
}

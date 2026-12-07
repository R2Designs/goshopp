import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { GIFT_GUIDES } from "@/lib/giftGuides";

const title = "Luxury Gifts in India";
const description =
  "Find high-end gift ideas for weddings, housewarmings, birthdays, anniversaries and festive occasions. Compare curated picks from Indian stores.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/gifts" },
  openGraph: { title, description, url: "/gifts" },
};

export default function GiftsPage() {
  return (
    <PageFrame>
      <section className="border-line relative rounded-[28px] border bg-white p-6 shadow-[0_16px_48px_-20px_rgba(0,0,0,0.2)] sm:p-9">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        <p className="text-muted-ink mt-4 max-w-3xl leading-relaxed">{description}</p>
      </section>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GIFT_GUIDES.map((guide) => (
          <li key={guide.slug}>
            <Link
              href={guide.path}
              className="border-line hover:bg-soft block h-full rounded-3xl border bg-white p-6"
            >
              <h2 className="text-lg font-semibold">{guide.label}</h2>
              <p className="text-muted-ink mt-2 text-sm leading-relaxed">{guide.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </PageFrame>
  );
}

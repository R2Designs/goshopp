import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL } from "@/lib/site";

const TITLE = "goshopp | Luxury Gifts & Premium Shopping in India";
const DESCRIPTION =
  "Discover high-end gifts for weddings, housewarmings, birthdays and anniversaries in India. Browse curated picks by occasion and compare products across Indian stores.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/" },
};

// The landing view is rendered by <Shell> in app/(main)/layout.tsx; this page adds the site's structured data.
export default function Home() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            name: "goshopp",
            url: `${SITE_URL}/`,
            description: DESCRIPTION,
            inLanguage: "en-IN",
            publisher: { "@id": `${SITE_URL}/#organization` },
            potentialAction: {
              "@type": "SearchAction",
              target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
              "query-input": "required name=search_term_string",
            },
          },
          {
            "@type": "Organization",
            "@id": `${SITE_URL}/#organization`,
            name: "goshopp",
            url: `${SITE_URL}/`,
            logo: `${SITE_URL}/apple-icon`,
            description: DESCRIPTION,
            areaServed: { "@type": "Country", name: "India" },
          },
        ],
      }}
    />
  );
}

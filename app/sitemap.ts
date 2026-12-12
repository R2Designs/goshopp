import { GIFT_OCCASIONS } from "@/lib/giftOccasions";
import { giftPagePath, giftPagePaths } from "@/lib/giftPages";
import { GUIDES } from "@/lib/guides";
import { SITE_URL } from "@/lib/site";
import type { MetadataRoute } from "next";

const site = SITE_URL;

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site}/`, changeFrequency: "daily", priority: 1 },
    { url: `${site}/gifts` },
    ...GIFT_OCCASIONS.map(({ slug }) => ({ url: `${site}/gifts/${slug}` })),
    { url: `${site}/best`, changeFrequency: "weekly", priority: 0.8 },
    ...GUIDES.map((g) => ({
      url: `${site}/best/${g.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    // Gift finder pages: /gifts/for/<who>[/<occasion>]
    ...giftPagePaths().map(({ who, occasion }) => ({
      url: `${site}${giftPagePath(who, occasion)}`,
      changeFrequency: "weekly" as const,
      priority: occasion ? 0.6 : 0.7,
    })),
    { url: `${site}/about`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${site}/privacy`, changeFrequency: "yearly", priority: 0.3 },
  ];
}

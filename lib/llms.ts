import { GIFT_GUIDES, GIFT_HUB_FAQS, type GiftGuide } from "./giftGuides";
import { GUIDES, type Guide } from "./guides";
import { RETAILERS } from "./retailers";
import { SITE_URL } from "./site";

/**
 * Plain-markdown descriptions of goshopp for AI assistants and answer engines, following the
 * llms.txt proposal (https://llmstxt.org): /llms.txt is a short map, /llms-full.txt has every guide.
 */

const TIER_LABEL = { premium: "Luxury and designer", everyday: "Everyday", budget: "Budget" } as const;

function storesByTier(): string {
  return (["premium", "everyday", "budget"] as const)
    .map((tier) => {
      const names = RETAILERS.filter((r) => r.tier === tier).map((r) => r.name);
      return `- ${TIER_LABEL[tier]}: ${names.join(", ")}`;
    })
    .join("\n");
}

const SUMMARY = `goshopp (${SITE_URL}) is a one-stop place to find curated gift ideas and compare products in India. It has gift guides for weddings, housewarmings, birthdays, anniversaries and Diwali, each with hand-picked ideas, budget tips and picks from premium Indian stores. One search shows products from many Indian online stores side by side, grouped into luxury, everyday and budget picks, with prices in rupees (INR). Clicking a product opens it on the store's own website, where the purchase happens. goshopp never handles checkout or payments.`;

const FACTS = `## Key facts

- Audience: shoppers in India; prices are in Indian rupees (₹, INR).
- Gift ideas: curated by occasion at ${SITE_URL}/gifts, with ideas under ₹5,000, ₹5,000 to ₹15,000 and ₹15,000 and up.
- What it does: searches many Indian stores at once and shows luxury, everyday and budget options side by side.
- Search URL pattern: ${SITE_URL}/search?q=<what you want>, for example ${SITE_URL}/search?q=electric%20kettle
- Prices: taken from stores' official APIs and affiliate product feeds and refreshed often. The store's own page is always the final word on price and stock.
- Money: goshopp may earn an affiliate commission when someone buys through its links. Commissions never change the order of results or the price the shopper pays.
- Price alerts: signed-in shoppers can save products and get an email when a saved product's price drops.

## Stores compared

${storesByTier()}`;

function giftLink(g: GiftGuide): string {
  return `- [${g.title}](${SITE_URL}${g.path}): ${g.description}`;
}

function guideLink(g: Guide): string {
  return `- [Best ${g.name.toLowerCase()} in India](${SITE_URL}/best/${g.slug}): ${g.description}`;
}

export function llmsTxt(): string {
  return `# goshopp

> ${SUMMARY}

${FACTS}

## Gift ideas by occasion

Curated gift guides written for India. Each lists named gift ideas, what to spend, how to choose and common questions, with live picks from premium stores.

- [All gift ideas](${SITE_URL}/gifts)
${GIFT_GUIDES.map(giftLink).join("\n")}

## Shopping guides

Buying guides written for India, each with live picks from luxury, everyday and budget stores, what to look for, typical prices and common questions.

${GUIDES.map(guideLink).join("\n")}

## About

- [How goshopp works](${SITE_URL}/about): where products come from and how goshopp makes money
- [Privacy](${SITE_URL}/privacy): what data goshopp keeps
- [All shopping guides](${SITE_URL}/best)

## Optional

- [Full text of every guide](${SITE_URL}/llms-full.txt): every gift guide and buying guide, with ideas, price ranges and FAQs, in one markdown file
`;
}

function guideMarkdown(g: Guide): string {
  const lower = g.name.toLowerCase();
  return `## Best ${lower} in India

Source: ${SITE_URL}/best/${g.slug}

${g.intro}

### How to choose ${lower}

${g.lookFor.map((t) => `- **${t.title}:** ${t.body}`).join("\n")}

### What to expect to pay

- Budget: ${g.priceBands.budget}
- Everyday: ${g.priceBands.everyday}
- Premium: ${g.priceBands.premium}

These are rough ranges. Stores change prices often; the store's own page is the final word.

### Questions people ask

${g.faqs.map((f) => `**${f.q}**\n\n${f.a}`).join("\n\n")}

### Compare live prices

Search goshopp for current listings: ${SITE_URL}/search?q=${encodeURIComponent(g.query)}
`;
}

function giftMarkdown(g: GiftGuide): string {
  return `## ${g.title}

Source: ${SITE_URL}${g.path}

${g.intro}

### Gift ideas

${g.ideas.map((idea, i) => `${i + 1}. **${idea.name}.** ${idea.why}`).join("\n")}

### Gift ideas by budget

- Under ₹5,000: ${g.budgets.under5k}
- ₹5,000 to ₹15,000: ${g.budgets.mid}
- ₹15,000 and up: ${g.budgets.premium}

### How to choose

${g.advice}

### Questions people ask

${g.faqs.map((f) => `**${f.q}**\n\n${f.a}`).join("\n\n")}
`;
}

export function llmsFullTxt(): string {
  return `# goshopp: gift ideas and shopping guides, full text

> ${SUMMARY}

${FACTS}

# Gift ideas

Source: ${SITE_URL}/gifts

${GIFT_HUB_FAQS.map((f) => `**${f.q}**\n\n${f.a}`).join("\n\n")}

${GIFT_GUIDES.map(giftMarkdown).join("\n")}
# Shopping guides

${GUIDES.map(guideMarkdown).join("\n")}`;
}

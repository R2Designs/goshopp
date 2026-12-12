import { NextResponse, type NextRequest } from "next/server";
import { briefFromParams, hasBrief } from "@/lib/giftBrief";
import { findGifts } from "@/lib/giftFinder";
import { MOCK_PRODUCTS } from "@/lib/mockData";
import { rememberProducts } from "@/lib/productStore";

export const dynamic = "force-dynamic";

/**
 * GET /api/gift-finder?for=&age=&to=&occasion=&in=&budget=&likes=
 * The homepage gift search: categories that suit the brief, each with products
 * from the built-in catalogue that fit the budget (lib/giftFinder.ts).
 */
export async function GET(req: NextRequest) {
  const { brief } = briefFromParams(req.nextUrl.searchParams);
  if (!hasBrief(brief)) {
    return NextResponse.json({ error: "Tell us a little about the gift" }, { status: 400 });
  }
  const result = findGifts(brief, MOCK_PRODUCTS);
  // So /go/<id> can find these products on this instance.
  rememberProducts([...result.picks, ...result.sections.flatMap((s) => s.products)]);
  return NextResponse.json(result, {
    headers: { "Cache-Control": "public, max-age=0, s-maxage=600, stale-while-revalidate=3600" },
  });
}

"use client";

/**
 * next/image loader that sends the browser straight to the retailer's CDN
 * instead of through Vercel's /_next/image optimizer.
 *
 * The optimizer is billed per source image, and once the plan's quota is used
 * up it answers 402 Payment Required for every image it hasn't cached yet,
 * which left new catalogue items showing only their alt text.
 *
 * Most store CDNs resize and recompress on the fly through their own URL
 * format, so we still get a srcset of small, compressed images: each card asks
 * for the width its layout needs instead of the 1500-2000px originals. Each
 * format below was checked against a live image on that CDN.
 */

type LoaderArgs = { src: string; width: number; quality?: number };

type Rewrite = (u: URL, width: number, quality: number) => boolean;

/** Myntra (Cloudinary): /w_640,q_75,c_limit,fl_progressive,f_auto/assets/images/... */
const myntra: Rewrite = (u, w, q) => {
  const path = u.pathname.replace(/^\/[a-z]_[^/]*\/(?=assets\/)/, "/");
  if (!path.startsWith("/assets/")) return false;
  u.pathname = `/w_${w},q_${q},c_limit,fl_progressive,f_auto${path}`;
  return true;
};

/** Flipkart: /image/{w}/{h}/...?q=75 */
const flipkart: Rewrite = (u, w, q) => {
  if (!/^\/image\/\d+\/\d+\//.test(u.pathname)) return false;
  u.pathname = u.pathname.replace(/^\/image\/\d+\/\d+\//, `/image/${w}/${w}/`);
  u.searchParams.set("q", String(q));
  return true;
};

/** Amazon: /images/I/{id}._AC_UL640_.jpg (keeps the whole photo, no crop). */
const amazon: Rewrite = (u, w) => {
  const m = u.pathname.match(/^(\/images\/I\/[^./]+)(?:\.[^/]*)?\.(jpe?g|png|webp)$/i);
  if (!m) return false;
  u.pathname = `${m[1]}._AC_UL${w}_.${m[2]}`;
  return true;
};

/** ImageKit (Nykaa, Croma): a /tr:w-640,q-75/ path segment. `after` = leading segments to keep in front of it. */
const imageKit =
  (after: number): Rewrite =>
  (u, w, q) => {
    const tr = `tr:w-${w},q-${q}`;
    if (/\/tr:[^/]+/.test(u.pathname)) {
      // Replace an existing transform: scale its box to `w`, keep its crop mode.
      u.pathname = u.pathname.replace(/\/tr:([^/]+)/, (_, t: string) => {
        const parts = t.split(",");
        const num = (k: string) => Number(parts.find((p) => p.startsWith(`${k}-`))?.slice(2));
        const [ow, oh] = [num("w"), num("h")];
        const h = ow > 0 && oh > 0 ? `,h-${Math.round((oh * w) / ow)}` : "";
        const keep = parts.filter((p) => !/^[whq]-/.test(p));
        return `/${[tr + h, ...keep].join(",")}`;
      });
      return true;
    }
    const parts = u.pathname.split("/"); // ["", seg1, seg2, ...]
    if (parts.length < after + 3) return false;
    parts.splice(after + 1, 0, tr);
    u.pathname = parts.join("/");
    return true;
  };

/** Shopify: ?width=640&quality=75 */
const shopify: Rewrite = (u, w, q) => {
  u.searchParams.set("width", String(w));
  u.searchParams.set("quality", String(q));
  return true;
};

const REWRITES: [RegExp, Rewrite][] = [
  [/^assets\.myntassets\.com$/, myntra],
  [/^rukmini\d*\.flixcart\.com$/, flipkart],
  [/^(m\.media-amazon\.com|images-eu\.ssl-images-amazon\.com)$/, amazon],
  [/^adn-static\d*\.nykaa\.com$/, imageKit(1)],
  [/^images-static\.nykaa\.com$/, imageKit(0)],
  [/^media\.tatacroma\.com$/, imageKit(0)],
  [/^cdn\.shopify\.com$/, shopify],
];

/** URL for this image at `width` px, or null when its CDN can't resize. */
function resized(src: string, width: number, quality: number): string | null {
  if (!src.startsWith("https://")) return null;
  let u: URL;
  try {
    u = new URL(src);
  } catch {
    return null;
  }
  const rewrite = REWRITES.find(([host]) => host.test(u.hostname))?.[1];
  return rewrite && rewrite(u, width, quality) ? u.toString() : null;
}

/** True when the loader can ask the image's CDN for a specific width. */
export function canResizeImage(src: string): boolean {
  return resized(src, 640, 75) !== null;
}

export default function retailerImageLoader({ src, width, quality }: LoaderArgs): string {
  return resized(src, width, quality ?? 75) ?? src;
}

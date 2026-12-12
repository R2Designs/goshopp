"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { canResizeImage } from "@/lib/imageLoader";
import { getRetailer } from "@/lib/retailers";
import { hidesPrice } from "@/lib/sampleListing";
import { recordClick } from "@/lib/taste";
import type { Product } from "@/lib/types";
import { toggleSaved } from "@/lib/wishlist";
import { formatINR } from "./PriceTag";

const EASE = [0.22, 1, 0.36, 1] as const;

/** /go link with the product URL as an allowlisted fallback for other server instances. */
export function goHref(p: Product): string {
  return `/go/${encodeURIComponent(p.id)}?u=${encodeURIComponent(p.productUrl)}`;
}

type Props = {
  product: Product;
  index: number;
  query: string;
  saved: boolean;
  nearYou: boolean;
  lowest: boolean;
  priority?: boolean;
  /** Optional row under the card (e.g. a price-alert toggle on /saved). */
  footer?: React.ReactNode;
  /** Why this was picked for the visitor ("You like Smeg"); shown as a badge. */
  reason?: string;
  /** Prefix for the shared-layout id, so the same product can sit in two grids on one page. */
  layoutScope?: string;
};

/** Little burst of pastel dots when a product is saved. */
function HeartBurst() {
  const colors = ["#EEA7B0", "#C9B8EE", "#BFD8F0", "#C6E0C2", "#F3DFA2", "#EEA7B0"];
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {colors.map((c, i) => {
        const angle = (i / colors.length) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute top-1/2 left-1/2 h-1.5 w-1.5 rounded-full"
            style={{ background: c }}
            initial={{ x: "-50%", y: "-50%", scale: 0.4, opacity: 1 }}
            animate={{ x: Math.cos(angle) * 20 - 3, y: Math.sin(angle) * 20 - 3, scale: 1, opacity: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
          />
        );
      })}
    </span>
  );
}

/** Shown in place of a missing or broken product photo: a calm tile, never raw alt text. */
function ImageFallback({ title, store }: { title: string; store?: string }) {
  return (
    <div className="text-muted-ink absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center">
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="h-9 w-9 opacity-50"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 7h12l1 13H5z" />
        <path d="M9 10V6a3 3 0 0 1 6 0v4" />
      </svg>
      {store && <span className="text-xs font-semibold tracking-wide uppercase opacity-70">{store}</span>}
      <span className="sr-only">{title}</span>
    </div>
  );
}

/**
 * Listing card: square photo with badges, a rating chip and a heart, then
 * the store as a small eyebrow, a two-line name and a display-type price.
 * The whole card is one link through /go.
 */
export function ProductCard({
  product: p,
  index,
  query,
  saved,
  nearYou,
  lowest,
  priority,
  reason,
  layoutScope = "card",
  footer,
}: Props) {
  const retailer = getRetailer(p.retailerId);
  const store = retailer?.name ?? "the store";
  const [burst, setBurst] = useState(0);
  // The image URL that failed to load, so a broken photo shows a tidy tile instead of alt text.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = !!p.imageUrl && failedSrc !== p.imageUrl;
  // Sample prices are made up, and Amazon prices may only be shown live from its API.
  const sample = hidesPrice(p);
  const discount = !sample && p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  // Never call a hidden price the lowest.
  lowest = lowest && !sample;
  const pick = (p.curatedScore ?? 0) >= 0.88;

  return (
    <motion.li
      layout
      layoutId={`${layoutScope}-${p.id}`}
      initial={{ opacity: 0, y: 28, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{
        layout: { type: "spring", stiffness: 300, damping: 32 },
        default: { duration: 0.55, ease: EASE, delay: Math.min(index % 24, 12) * 0.045 },
      }}
      className="group relative"
    >
      <a
        href={goHref(p)}
        target="_blank"
        rel="noopener noreferrer sponsored"
        onClick={() =>
          recordClick({
            productId: p.id,
            retailerId: p.retailerId,
            tier: p.tier,
            price: p.price,
            category: p.category,
            brand: p.brand,
            query,
          })
        }
        className="block rounded-[22px]"
      >
        <div className="bg-soft relative isolate aspect-square overflow-hidden rounded-[22px] ring-1 ring-black/[0.04] ring-inset">
          {showImage ? (
            <Image
              src={p.imageUrl}
              alt={p.title}
              fill
              sizes="(min-width: 1536px) 16vw, (min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              priority={priority}
              // CDNs we can't resize serve one web-sized file, so skip the srcset.
              unoptimized={!canResizeImage(p.imageUrl)}
              onError={() => setFailedSrc(p.imageUrl)}
              // Show the whole product, never a crop: contain it with breathing room,
              // and multiply so a store's white photo background melts into the tile.
              className={`${p.category === "book" ? "object-contain p-[9%] drop-shadow-lg" : "object-contain p-[7%] mix-blend-multiply"} transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]`}
            />
          ) : (
            <ImageFallback title={p.title} store={retailer?.name} />
          )}
          {/* soft sheen that sweeps across on hover */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full"
          />

          <div aria-hidden className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
            {lowest && (
              <motion.span
                initial={{ scale: 0, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 18, delay: 0.3 }}
                className="bg-beurre text-ink rounded-full px-2.5 py-1 text-[10.5px] font-bold tracking-[0.02em] shadow-sm"
              >
                Lowest price
              </motion.span>
            )}
            {!lowest && reason && (
              <span className="bg-lavande text-ink rounded-full px-2.5 py-1 text-[10.5px] font-bold tracking-[0.02em] shadow-sm">
                {reason}
              </span>
            )}
            {!lowest && !reason && pick && (
              <span className="font-display text-ink rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-bold tracking-[-0.02em] shadow-sm backdrop-blur">
                goshopp pick
              </span>
            )}
            {nearYou && (
              <span className="bg-pistache text-ink rounded-full px-2.5 py-1 text-[10.5px] font-bold tracking-[0.02em] shadow-sm">
                Near you
              </span>
            )}
          </div>
          {p.rating && !sample ? (
            <span className="text-ink absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-white/85 px-2 py-0.5 text-[12px] font-semibold tabular-nums shadow-sm backdrop-blur">
              <svg aria-hidden viewBox="0 0 24 24" className="h-3 w-3 text-[#E0A526]" fill="currentColor">
                <path d="m12 2.8 2.8 6 6.5.6-4.9 4.4 1.4 6.4L12 17l-5.8 3.2 1.4-6.4-4.9-4.4 6.5-.6z" />
              </svg>
              {p.rating.toFixed(1)}
              <span className="sr-only">out of 5</span>
            </span>
          ) : null}
        </div>

        <div className="mt-4 px-1">
          <p className="text-muted-ink truncate text-[10.5px] font-semibold tracking-[0.14em] uppercase">
            {p.category === "book" && p.brand ? (
              <>
                <span className="sr-only">by </span>
                {p.brand}
                <span aria-hidden> · </span>
                <span className="sr-only">, </span>
              </>
            ) : null}
            <span className="sr-only">Sold by </span>
            {store}
          </p>
          <h3 className="text-ink/90 mt-1.5 line-clamp-2 min-h-[2.6em] text-[14.5px] leading-[1.3] font-medium tracking-[-0.01em] sm:text-[15px]">
            {p.title}
          </h3>
          {sample ? (
            <p className="font-display text-primary mt-2.5 inline-flex items-center gap-1 text-[15px] font-semibold tracking-[-0.02em]">
              Check price <span aria-hidden>↗</span>
              <span className="sr-only"> on {store}</span>
            </p>
          ) : (
            <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-display text-[19px] leading-none font-semibold tracking-[-0.03em] tabular-nums sm:text-xl">
                {formatINR(p.price)}
              </span>
              {discount > 0 && (
                <>
                  <s className="text-muted-ink text-[13px] tabular-nums">
                    <span className="sr-only">was </span>
                    {formatINR(p.mrp!)}
                  </s>
                  <span className="bg-pistache/70 rounded-full px-1.5 py-0.5 text-[11px] leading-none font-bold text-[#245C39]">
                    −{discount}%<span className="sr-only"> off</span>
                  </span>
                </>
              )}
            </p>
          )}
          <span className="sr-only">
            {lowest ? "Lowest price. " : ""}
            {reason ? `${reason}. ` : ""}
            {nearYou ? "Delivers near you. " : ""}Opens in a new tab.
          </span>
        </div>
      </a>

      {/* Save (heart) sits outside the link so it doesn't navigate. */}
      <motion.button
        type="button"
        onClick={() => {
          if (toggleSaved(p)) setBurst((n) => n + 1);
        }}
        whileTap={{ scale: 0.8 }}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${p.title} from saved` : `Save ${p.title}`}
        className="absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-white/80 shadow-sm backdrop-blur transition-colors hover:bg-white"
      >
        <motion.svg
          key={saved ? "on" : "off"}
          initial={{ scale: saved ? 0.4 : 1 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 600, damping: 12 }}
          aria-hidden
          viewBox="0 0 24 24"
          className="h-[18px] w-[18px]"
          fill={saved ? "#EEA7B0" : "none"}
          stroke={saved ? "#EEA7B0" : "#222"}
          strokeWidth={1.8}
        >
          <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" />
        </motion.svg>
        <AnimatePresence>{burst > 0 && saved && <HeartBurst key={burst} />}</AnimatePresence>
      </motion.button>
      {footer ? <div className="mt-3 px-1">{footer}</div> : null}
    </motion.li>
  );
}

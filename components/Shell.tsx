"use client";

import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useIsPresent,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { GIFT_OCCASIONS, findGiftOccasion } from "@/lib/giftOccasions";
import { queryCategories } from "@/lib/matching";
import type { Pick } from "@/lib/personalize";
import { clearTaste, getClicks, recordSearch, useTasteQuery } from "@/lib/taste";
import { getLocalWishlist } from "@/lib/wishlist";
import { isMode, type Mode, type Product } from "@/lib/types";
import { AccountButton } from "./AccountButton";
import { CategoryBar } from "./CategoryBar";
import { GiftFinder } from "./GiftFinder";
import { GiftResults } from "./GiftResults";
import { HeroVideo } from "./HeroVideo";
import { giftPagePath } from "@/lib/giftPages";
import { Logo } from "./Logo";
import { PincodeChip } from "./PincodeChip";
import { ProductGrid } from "./ProductGrid";
import { SavedLink } from "./SavedLink";
import { Results } from "./Results";
import { SearchBar } from "./SearchBar";
import { SkeletonGrid } from "./SkeletonGrid";

const EASE = [0.22, 1, 0.36, 1] as const;
const OccasionLink = motion.create(Link);

export function searchHref(q: string) {
  return `/search?q=${encodeURIComponent(q)}`;
}

/** New searches start at the top of the page (the shell persists, so Next won't scroll for us). */
function toTop() {
  window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
}

/** Fade up-and-out used by landing-only content during the search transition. */
const leave = { exit: { opacity: 0, y: -24, transition: { duration: 0.35, ease: EASE } } };

/* ───────────────────────── Header ───────────────────────── */

function SiteHeader({ children }: { children?: React.ReactNode }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8));

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: EASE }}
      className={`sticky top-0 z-40 bg-white/90 backdrop-blur-xl transition-shadow duration-300 ${
        scrolled ? "shadow-[0_1px_0_#ebebeb,0_8px_24px_-16px_rgba(0,0,0,0.25)]" : "shadow-[0_1px_0_#ebebeb]"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-[1760px] items-center gap-4 px-4 sm:px-6 lg:h-20 lg:px-10">
        <motion.div layoutId="goshopp-logo" className="shrink-0">
          <Link href="/" aria-label="goshopp home" className="block rounded-xl">
            <Logo size="sm" />
          </Link>
        </motion.div>
        {children}
      </div>
    </motion.header>
  );
}

/* ───────────────────────── Landing ───────────────────────── */

function TrendingShelf({ onSearch }: { onSearch: (q: string) => void }) {
  const [products, setProducts] = useState<Product[] | null>(null);
  useEffect(() => {
    const ac = new AbortController();
    fetch("/api/trending", { signal: ac.signal })
      .then((r) => r.json())
      .then((d: { products: Product[] }) => setProducts(d.products))
      .catch(() => {
        if (!ac.signal.aborted) setProducts([]);
      });
    return () => ac.abort();
  }, []);

  // Nothing to show (e.g. only sample products, which are hidden): skip the shelf.
  if (products?.length === 0) return null;

  return (
    <section aria-labelledby="trending" className="mt-12">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 id="trending" className="text-2xl font-bold tracking-tight">
            Trending right now
          </h2>
          <p className="text-muted-ink mt-1 text-sm">
            Hand-picked finds and the best deals across 27 stores.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSearch("perfume")}
          className="text-ink hidden rounded-full text-sm font-semibold underline underline-offset-4 sm:block"
        >
          Explore perfume
        </button>
      </div>
      {products === null ? (
        <SkeletonGrid count={10} heading={false} />
      ) : (
        <ProductGrid products={products} query="trending" priorityFirst />
      )}
    </section>
  );
}

const PICKS_SHOWN = 12;

/**
 * "Picked for you": products chosen from the visitor's local taste summary.
 * Hidden until there is some history (a search, click or heart). It is
 * fetched once per visit, so hearting a card doesn't reshuffle the shelf.
 */
function PicksShelf() {
  const taste = useTasteQuery();
  const hasTaste = new URLSearchParams(taste).has("c");
  const [picks, setPicks] = useState<Pick[] | null>(null);
  const [cleared, setCleared] = useState(false);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current || !hasTaste) return;
    fetched.current = true;
    const ac = new AbortController();
    let done = false;
    fetch(`/api/picks?${taste}`, { signal: ac.signal })
      .then((r) => r.json())
      .then((d: { picks: Pick[] }) => {
        // Skip what's already saved; things already opened go to the back.
        const { items, legacyIds } = getLocalWishlist();
        const saved = new Set([...legacyIds, ...items.map((i) => i.id)]);
        const opened = new Set(getClicks().map((c) => c.productId));
        const fresh = d.picks.filter((p) => !saved.has(p.product.id));
        const ordered = [
          ...fresh.filter((p) => !opened.has(p.product.id)),
          ...fresh.filter((p) => opened.has(p.product.id)),
        ];
        setPicks(ordered.slice(0, PICKS_SHOWN));
      })
      .catch(() => {
        if (!ac.signal.aborted) setPicks([]);
      })
      .finally(() => {
        done = !ac.signal.aborted;
      });
    return () => {
      // Only an unfinished request (e.g. Strict Mode's double effect) is retried.
      if (!done) {
        ac.abort();
        fetched.current = false;
      }
    };
  }, [taste, hasTaste]);

  if (cleared || !hasTaste || (picks !== null && picks.length === 0)) return null;

  return (
    <motion.section
      aria-labelledby="for-you"
      className="mt-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 id="for-you" className="text-2xl font-bold tracking-tight">
            Picked for you
          </h2>
          <p className="text-muted-ink mt-1 text-sm">
            Based on what you’ve searched, opened and saved on this device.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            clearTaste();
            setCleared(true);
          }}
          className="text-ink shrink-0 rounded-full text-sm font-semibold underline underline-offset-4"
        >
          Start fresh
        </button>
      </div>
      {picks === null ? (
        <SkeletonGrid count={6} heading={false} />
      ) : (
        <ProductGrid
          products={picks.map((p) => p.product)}
          reasons={new Map(picks.map((p) => [p.product.id, p.reason]))}
          query="for-you"
          layoutScope="pick"
        />
      )}
    </motion.section>
  );
}

function Landing() {
  const router = useRouter();
  const present = useIsPresent();
  const [hasResults, setHasResults] = useState(false);
  // The finder is open (typing or filling blanks): on phones the wordmark steps aside so the box sits up top, above the keyboard.
  const [typing, setTyping] = useState(false);
  // New searches open on the tab that suits this visitor's taste profile.
  const go = (q: string) => {
    toTop();
    router.push(searchHref(q));
  };

  return (
    <motion.div
      key="landing"
      className={`flex flex-1 flex-col ${present ? "" : "pointer-events-none absolute inset-x-0 top-0"}`}
      exit={{ opacity: 1 }}
    >
      <SiteHeader>
        <nav aria-label="Site" className="ml-auto flex items-center gap-1 text-sm font-semibold">
          <Link href="/about" className="hover:bg-soft rounded-full px-4 py-2.5">
            About
          </Link>
          <Link href="/privacy" className="hover:bg-soft hidden rounded-full px-4 py-2.5 sm:block">
            Privacy
          </Link>
          <SavedLink />
          <div className="ml-1">
            <AccountButton />
          </div>
        </nav>
      </SiteHeader>

      <main id="main" className="mx-auto w-full max-w-[1760px] flex-1 px-4 sm:px-6 lg:px-10">
        {/* Hero: a search-first gift finder that fills the first screen. */}
        <motion.section
          layout
          transition={{ layout: { type: "spring", stiffness: 220, damping: 32 } }}
          className={`relative isolate z-10 mt-4 flex flex-col justify-center rounded-[28px] px-2 text-center sm:mt-6 sm:px-6 ${
            hasResults
              ? "py-4 sm:py-6"
              : `min-h-[calc(100svh-96px)] py-10 sm:min-h-[calc(100svh-128px)] lg:min-h-[calc(100svh-136px)] ${
                  typing ? "max-sm:justify-start max-sm:py-4" : ""
                }`
          }`}
        >
          {/* Backdrop: party footage under a translucent pastel card that covers the whole hero (clipped on its own layer so the box can overflow). */}
          <HeroVideo compact={hasResults} />

          {/* Holds the hint and the search box above the footage. */}
          <motion.div
            layout
            transition={{ layout: { type: "spring", stiffness: 220, damping: 32 } }}
            className={`relative z-30 mx-auto w-full max-w-[1080px] rounded-[32px] ${
              hasResults ? "p-2 sm:p-3" : "px-1 py-7 sm:px-10 sm:py-10"
            }`}
          >
            <AnimatePresence initial={false}>
              {!hasResults && (
                // Big wordmark above the search box, search-engine style (the header logo stays the link home).
                <motion.p
                  key="wordmark"
                  aria-hidden
                  {...leave}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
                  transition={{ delay: 0.1, duration: 0.6, ease: EASE }}
                  className={`font-display text-primary mb-3 text-[56px] leading-none font-bold tracking-[-0.05em] sm:mb-4 sm:text-[88px] lg:text-[104px] ${typing ? "max-sm:hidden" : ""}`}
                >
                  goshopp
                </motion.p>
              )}
              {!hasResults && (
                <motion.h1
                  key="hint"
                  {...leave}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
                  transition={{ delay: 0.2, duration: 0.6, ease: EASE }}
                  className={`text-ink/80 mb-4 text-sm font-semibold sm:mb-5 sm:text-base ${typing ? "max-sm:hidden" : ""}`}
                >
                  Curated collection of premium gifting products with the best price across stores
                </motion.h1>
              )}
            </AnimatePresence>
            {hasResults && <h1 className="sr-only">goshopp gift finder</h1>}

            <motion.div
              className="relative z-30 flex justify-center"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.35, type: "spring", stiffness: 200, damping: 22 }}
            >
              <Suspense fallback={<GiftFinderFallback />}>
                <GiftFinder onSubmittedChange={setHasResults} onExpandedChange={setTyping} />
              </Suspense>
            </motion.div>
          </motion.div>

          {!hasResults && !typing && (
            <motion.button
              type="button"
              {...leave}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 0.6 }}
              onClick={() =>
                document.getElementById("browse")?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
              className="text-ink absolute inset-x-0 bottom-6 z-20 mx-auto hidden w-fit items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold shadow-sm backdrop-blur sm:flex"
            >
              Or browse the shop
              <motion.svg
                aria-hidden
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                animate={{ y: [0, 4, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              >
                <path d="m6 9 6 6 6-6" />
              </motion.svg>
            </motion.button>
          )}
        </motion.section>

        <Suspense fallback={null}>
          <GiftResults />
        </Suspense>

        <div id="browse" className="scroll-mt-24">
          <motion.div {...leave} className="mt-10">
            <CategoryBar onSelect={go} delay={0.8} />
          </motion.div>

          <motion.nav
            aria-label="Shop gifts by occasion"
            {...leave}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
            className="mt-5 flex flex-wrap items-center justify-center gap-2"
          >
            <span className="text-ink/70 text-sm font-semibold">Occasions</span>
            {GIFT_OCCASIONS.map((occasion) => (
              <OccasionLink
                key={occasion.label}
                href={searchHref(occasion.query)}
                onNavigate={toTop}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="bg-soft scroll-mb-16 rounded-full px-3.5 py-1.5 text-sm font-medium"
              >
                {occasion.label}
              </OccasionLink>
            ))}
          </motion.nav>

          <motion.div {...leave}>
            <PicksShelf />
          </motion.div>

          <motion.div {...leave}>
            <TrendingShelf onSearch={go} />
          </motion.div>

          <PopularGiftSearches />
        </div>
      </main>
    </motion.div>
  );
}

/** Popular gift searches, each its own crawlable page (/gifts/for/…), linked so people and crawlers find them. */
const POPULAR_GIFT_PAGES: [who: string, occasion: string | undefined, label: string][] = [
  ["grandfather", "birthday", "Birthday gifts for grandfather"],
  ["mother", "birthday", "Birthday gifts for mom"],
  ["father", "birthday", "Birthday gifts for dad"],
  ["wife", "anniversary", "Anniversary gifts for wife"],
  ["husband", "anniversary", "Anniversary gifts for husband"],
  ["couple", "wedding", "Wedding gifts for the couple"],
  ["brother", "wedding", "Gifts for brother’s wedding"],
  ["friend", "housewarming", "Housewarming gifts for friends"],
  ["sister", "rakhi", "Rakhi gifts for sister"],
  ["brother", "rakhi", "Rakhi gifts for brother"],
  ["boss", "diwali", "Diwali gifts for boss"],
  ["colleague", "farewell", "Farewell gifts for colleagues"],
  ["girlfriend", "valentines", "Valentine’s gifts for girlfriend"],
  ["boyfriend", "birthday", "Birthday gifts for boyfriend"],
  ["teacher", "thank-you", "Thank-you gifts for teachers"],
  ["parents", undefined, "Gifts for parents"],
];

function PopularGiftSearches() {
  return (
    <nav aria-labelledby="popular-gifts" className="border-line mt-14 border-t pt-10 pb-6">
      <h2 id="popular-gifts" className="font-display text-xl font-bold tracking-tight">
        Popular gift searches
      </h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {POPULAR_GIFT_PAGES.map(([who, occasion, label]) => (
          <li key={label}>
            <Link
              href={giftPagePath(who, occasion)}
              className="border-line hover:bg-soft inline-flex rounded-full border px-3.5 py-1.5 text-sm"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Same size as the gift finder's empty box, so nothing jumps while it loads. */
function GiftFinderFallback() {
  return (
    <div className="h-[63px] w-full max-w-[820px] rounded-[30px] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.06)] sm:h-[67px]" />
  );
}

/* ───────────────────────── Results ───────────────────────── */

function ResultsView() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const modeParam = params.get("mode");
  const mode: Mode = isMode(modeParam) ? modeParam : "all";
  const present = useIsPresent();
  const occasion = findGiftOccasion(q);
  const activeCategory = occasion ? null : ([...queryCategories(q)][0] ?? null);
  const newSearch = (nq: string) => {
    toTop();
    router.push(searchHref(nq));
  };

  // Remember every query that reaches the results page (typed, chip or shared link).
  useEffect(() => {
    if (q) recordSearch(q);
  }, [q]);

  return (
    <motion.div
      key="results"
      className={`flex flex-1 flex-col ${present ? "" : "pointer-events-none absolute inset-x-0 top-0"}`}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
    >
      <SiteHeader>
        <div className="flex min-w-0 flex-1 justify-center">
          <SearchBar variant="header" defaultValue={q} onSubmit={newSearch} />
        </div>
        <div className="flex shrink-0 items-center justify-end gap-1">
          <SavedLink />
          <AccountButton />
        </div>
      </SiteHeader>

      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4, ease: EASE }}
        className="mx-auto w-full max-w-[1760px] px-4 pt-4 sm:px-6 lg:px-10"
      >
        <CategoryBar active={activeCategory} onSelect={newSearch} />
      </motion.div>

      <main id="main" className="mx-auto w-full max-w-[1760px] flex-1 px-4 pt-6 pb-10 sm:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.45, ease: EASE }}
          className="mb-8 flex flex-wrap items-center justify-between gap-3"
        >
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            {occasion?.query ?? `Results for “${q}”`}
          </h1>
          <div className="md:hidden">
            <PincodeChip />
          </div>
        </motion.div>
        <Results q={q} mode={mode} />
      </main>
    </motion.div>
  );
}

/**
 * Persistent shell for "/" and "/search". It lives in a shared layout and
 * stays mounted across navigation, so the search pill's shared layoutId can
 * morph between the hero and the sticky header (and back on browser Back).
 */
export function Shell() {
  const pathname = usePathname();
  const isSearch = pathname.startsWith("/search");

  return (
    <LayoutGroup>
      <AnimatePresence initial={false}>
        {isSearch ? (
          <Suspense key="results" fallback={null}>
            <ResultsView />
          </Suspense>
        ) : (
          <Landing key="landing" />
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}

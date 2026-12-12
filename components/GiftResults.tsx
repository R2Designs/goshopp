"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CATEGORY_ICONS } from "@/lib/categories";
import { briefFromParams, briefToParams, findOccasion, findRelation, hasBrief } from "@/lib/giftBrief";
import { PAGE_RELATIONS, giftPagePath } from "@/lib/giftPages";
import type { GiftFinderResult } from "@/lib/giftFinder";
import { ProductGrid } from "./ProductGrid";
import { SkeletonGrid } from "./SkeletonGrid";
import { StoreSearchLinks } from "./StoreSearchLinks";

const EASE = [0.22, 1, 0.36, 1] as const;

type State = { key: string; data: GiftFinderResult | null; error: boolean };

/**
 * Tailored gift ideas under the homepage gift finder, driven by the URL
 * (/?for=grandfather&occasion=housewarming&budget=5,000…).
 * Every suggested category is its own open section (why it suits, then its
 * products), with a row of jump links at the top. Nothing hides behind tabs.
 */
export function GiftResults() {
  const params = useSearchParams();
  const { brief, text } = useMemo(() => briefFromParams(new URLSearchParams(params.toString())), [params]);
  const key = briefToParams(brief).toString();
  const active = hasBrief(brief);
  const [state, setState] = useState<State>({ key: "", data: null, error: false });

  useEffect(() => {
    if (!active) return;
    const ac = new AbortController();
    fetch(`/api/gift-finder?${key}`, { signal: ac.signal })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then((data: GiftFinderResult) => setState({ key, data, error: false }))
      .catch(() => {
        if (!ac.signal.aborted) setState({ key, data: null, error: true });
      });
    return () => ac.abort();
  }, [key, active]);

  // The shareable, indexable page behind this search (recipient and occasion only).
  const relation = brief.who ? findRelation(brief.who) : undefined;
  const occasion = brief.occasion ? findOccasion(brief.occasion) : undefined;
  const pageHref =
    relation && PAGE_RELATIONS.some((r) => r.id === relation.id)
      ? giftPagePath(relation.id, occasion?.id)
      : null;

  const loading = state.key !== key;
  const data = loading ? null : state.data;
  if (!active) return null;

  return (
    <motion.section
      aria-labelledby="gift-ideas"
      aria-busy={loading}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="mt-8 scroll-mt-24 sm:mt-10"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h2 id="gift-ideas" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {data?.headline ?? (state.error && !loading ? "Gift ideas" : "Finding gift ideas…")}
          </h2>
          <p className="text-muted-ink mt-1 text-sm">{data?.summary ?? " "}</p>
          {pageHref && (
            <Link
              href={pageHref}
              className="text-ink mt-2 inline-block text-sm font-semibold underline underline-offset-4"
            >
              {occasion ? `All ${occasion.label.toLowerCase()} gift ideas` : "All gift ideas"} for{" "}
              {relation?.id === "couple" ? "the couple" : `your ${relation?.label}`} →
            </Link>
          )}
        </div>
        {/* A short query ("smeg kettle") may want the regular product search too. */}
        {text && text.trim().split(/\s+/).length <= 4 && (
          <Link
            href={`/search?q=${encodeURIComponent(text)}`}
            className="text-ink max-w-full truncate rounded-full text-sm font-semibold underline underline-offset-4"
          >
            Search all stores for “{text}”
          </Link>
        )}
      </div>

      {loading && (
        <>
          <div className="no-scrollbar -mx-4 mb-8 flex gap-2 overflow-x-hidden px-4">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="goshopp-shimmer h-10 w-32 shrink-0 rounded-full" />
            ))}
          </div>
          <SkeletonGrid count={10} heading={false} />
        </>
      )}

      {!loading && state.error && (
        <p className="bg-soft text-ink rounded-[24px] px-6 py-8 text-center text-sm">
          We couldn’t load gift ideas just now. Please try again in a moment.
        </p>
      )}

      {data && data.sections.length === 0 && (
        <div className="bg-creme rounded-[24px] px-6 py-10 text-center">
          <p className="text-ink font-semibold">Nothing in our catalogue fits that just yet.</p>
          <p className="text-muted-ink mx-auto mt-1 max-w-md text-sm">
            Try a higher budget, or leave the category blank so we can suggest ideas.
          </p>
          {data.storeQuery && (
            <StoreSearchLinks query={data.storeQuery} className="mt-6 flex flex-col items-center" />
          )}
        </div>
      )}

      {data && data.sections.length > 0 && (
        <>
          {data.storeQuery && (
            <div className="bg-creme mb-8 rounded-[24px] px-5 py-5 sm:px-6">
              <p className="text-ink mb-3 text-sm font-semibold">
                We don’t list {data.storeQuery.replace(/ for (?:men|women)$/, "")} yet. Below are other ideas
                they may like.
              </p>
              <StoreSearchLinks query={data.storeQuery} />
            </div>
          )}

          {/* Jump links: every idea is on the page; these just scroll to it. */}
          {data.sections.length > 1 && (
            <nav
              aria-label="Gift ideas on this page"
              className="no-scrollbar -mx-4 mb-4 overflow-x-auto px-4 pb-1"
            >
              <ul className="flex min-w-max gap-2">
                {data.sections.map((s, i) => (
                  <motion.li
                    key={s.category}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.35, ease: EASE }}
                  >
                    <a
                      href={`#gift-${s.category}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document
                          .getElementById(`gift-${s.category}`)
                          ?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className="border-line text-ink hover:bg-soft flex items-center gap-2 rounded-full border bg-white py-1.5 pr-3.5 pl-1.5 text-sm font-semibold transition-colors"
                    >
                      <span
                        aria-hidden
                        className="grid h-7 w-7 place-items-center rounded-full"
                        style={{ background: s.tint }}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="text-ink h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.7}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          dangerouslySetInnerHTML={{ __html: CATEGORY_ICONS[s.category] }}
                        />
                      </span>
                      {s.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>
          )}

          {/* Every idea as its own section, all open. */}
          <div className="flex flex-col">
            {data.sections.map((s, i) => (
              <motion.section
                key={`${key}-${s.category}`}
                id={`gift-${s.category}`}
                aria-labelledby={`gift-${s.category}-title`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 3) * 0.08, duration: 0.45, ease: EASE }}
                className="border-line scroll-mt-28 border-t pt-8 pb-10 first:border-t-0 first:pt-4"
              >
                <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <span
                      aria-hidden
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl"
                      style={{ background: s.tint }}
                    >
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
                      <h3
                        id={`gift-${s.category}-title`}
                        className="text-xl font-bold tracking-tight sm:text-2xl"
                      >
                        {s.label}
                      </h3>
                      <p className="text-muted-ink mt-0.5 text-sm">{s.reason}</p>
                      {s.because.length > 0 && (
                        <p className="mt-2 flex flex-wrap gap-1.5">
                          {s.because.map((t) => (
                            <span
                              key={t}
                              className="bg-soft text-ink rounded-full px-2.5 py-0.5 text-xs font-semibold"
                            >
                              {t}
                            </span>
                          ))}
                        </p>
                      )}
                    </div>
                  </div>
                  <Link
                    href={`/search?q=${encodeURIComponent(s.query)}`}
                    className="text-ink shrink-0 rounded-full text-sm font-semibold underline underline-offset-4"
                  >
                    See all {s.total} {s.label.toLowerCase()}
                  </Link>
                </div>
                {s.overBudget && (
                  <p className="bg-beurre/60 text-ink mb-6 rounded-2xl px-4 py-3 text-sm">
                    Nothing here fits the budget, so these are the most affordable {s.label.toLowerCase()} we
                    list.
                  </p>
                )}
                <ProductGrid
                  products={s.products}
                  query={`gift-finder:${s.query}`}
                  layoutScope={`gift-${s.category}`}
                  priorityFirst={i === 0}
                />
              </motion.section>
            ))}
          </div>
        </>
      )}
    </motion.section>
  );
}

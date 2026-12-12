"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CATEGORY_ICONS } from "@/lib/categories";
import { briefFromParams, briefToParams, hasBrief } from "@/lib/giftBrief";
import type { GiftFinderResult } from "@/lib/giftFinder";
import { ProductGrid } from "./ProductGrid";
import { SkeletonGrid } from "./SkeletonGrid";
import { StoreSearchLinks } from "./StoreSearchLinks";

const EASE = [0.22, 1, 0.36, 1] as const;

type State = { key: string; data: GiftFinderResult | null; error: boolean };

/**
 * Tailored gift ideas under the homepage gift finder, driven by the URL
 * (/?for=grandfather&occasion=housewarming&budget=5,000…).
 * A row of idea cards (Top picks + each suggested category, with why it
 * suits) switches the product grid below it.
 */
export function GiftResults() {
  const params = useSearchParams();
  const { brief, text } = useMemo(() => briefFromParams(new URLSearchParams(params.toString())), [params]);
  const key = briefToParams(brief).toString();
  const active = hasBrief(brief);
  const [state, setState] = useState<State>({ key: "", data: null, error: false });
  const [tab, setTab] = useState<string>("picks");
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setTab("picks");
  }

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

  const loading = state.key !== key;
  const data = loading ? null : state.data;
  const reasons = useReasons(data);
  if (!active) return null;
  // One idea only (they named a category): no need for a separate "Top picks".
  const single = data?.sections.length === 1;
  const section = single ? data?.sections[0] : data?.sections.find((s) => s.category === tab);
  const products = section ? section.products : (data?.picks ?? []);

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
          <div className="no-scrollbar -mx-4 mb-8 flex gap-3 overflow-x-hidden px-4">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="goshopp-shimmer h-[132px] w-[220px] shrink-0 rounded-[24px]" />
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

          {/* Idea cards: Top picks, then each suggested category. */}
          <nav aria-label="Gift ideas" className="no-scrollbar -mx-4 mb-8 overflow-x-auto px-4 pt-1 pb-2">
            <ul className="flex min-w-max gap-3">
              {!single && (
                <IdeaCard
                  index={0}
                  selected={tab === "picks"}
                  onSelect={() => setTab("picks")}
                  title="Top picks"
                  reason="The best of every idea, in one place"
                  count={data.picks.length}
                  gradient
                />
              )}
              {data.sections.map((s, i) => (
                <IdeaCard
                  key={s.category}
                  index={i + 1}
                  selected={single || tab === s.category}
                  onSelect={() => setTab(s.category)}
                  title={s.label}
                  reason={s.reason}
                  tags={s.because}
                  count={s.total}
                  tint={s.tint}
                  icon={CATEGORY_ICONS[s.category]}
                  overBudget={s.overBudget}
                />
              ))}
            </ul>
          </nav>

          {section?.overBudget && (
            <p className="bg-beurre/60 text-ink mb-6 rounded-2xl px-4 py-3 text-sm">
              Nothing here fits the budget, so these are the most affordable {section.label.toLowerCase()} we
              list.
            </p>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={`${key}-${tab}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ duration: 0.35, ease: EASE }}
              role="region"
              aria-label={section ? section.label : "Top picks"}
            >
              <ProductGrid
                products={products}
                query={`gift-finder:${section?.query ?? "picks"}`}
                reasons={section ? undefined : reasons}
                layoutScope={`gift-${tab}`}
                priorityFirst
              />
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {section ? (
              <Link
                href={`/search?q=${encodeURIComponent(section.query)}`}
                className="goshopp-button rounded-full px-5 py-3 text-sm font-semibold"
              >
                See every {section.label.toLowerCase()} we list
              </Link>
            ) : (
              data.sections.slice(0, 3).map((s) => (
                <button
                  key={s.category}
                  type="button"
                  onClick={() => setTab(s.category)}
                  className="border-line text-ink hover:bg-soft rounded-full border bg-white px-4 py-2.5 text-sm font-semibold transition-colors"
                >
                  More {s.label.toLowerCase()}
                </button>
              ))
            )}
          </div>
        </>
      )}
    </motion.section>
  );
}

/** "Top picks" badges: the tag that brought each product in ("Loves reading", "Housewarming"). */
function useReasons(data: GiftFinderResult | null): Map<string, string> {
  return useMemo(() => {
    const m = new Map<string, string>();
    for (const s of data?.sections ?? []) {
      const tag = s.because.find((b) => b.startsWith("Loves")) ?? s.because[0];
      if (!tag || tag === "You asked for it") continue;
      for (const p of s.products) if (!m.has(p.id)) m.set(p.id, tag);
    }
    return m;
  }, [data]);
}

function IdeaCard({
  index,
  selected,
  onSelect,
  title,
  reason,
  tags = [],
  count,
  tint,
  icon,
  gradient,
  overBudget,
}: {
  index: number;
  selected: boolean;
  onSelect: () => void;
  title: string;
  reason: string;
  tags?: string[];
  count: number;
  tint?: string;
  icon?: string;
  gradient?: boolean;
  overBudget?: boolean;
}) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.06 * index, duration: 0.45, ease: EASE }}
    >
      <motion.button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.97 }}
        className={`relative flex h-full w-[240px] flex-col gap-2 overflow-hidden rounded-[24px] p-4 text-left transition-shadow max-sm:w-[210px] sm:w-[260px] ${
          selected
            ? "shadow-[0_0_0_2px_var(--ink),0_12px_28px_-14px_rgba(0,0,0,0.35)]"
            : "shadow-[0_0_0_1px_var(--line)] hover:shadow-[0_0_0_1px_var(--line),0_10px_24px_-14px_rgba(0,0,0,0.3)]"
        }`}
      >
        <span
          aria-hidden
          className={`absolute inset-0 -z-10 ${gradient ? "goshopp-gradient opacity-70" : "bg-white"}`}
        />
        <span className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/80"
            style={tint ? { background: tint } : undefined}
          >
            {icon ? (
              <svg
                viewBox="0 0 24 24"
                className="text-ink h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                dangerouslySetInnerHTML={{ __html: icon }}
              />
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="text-ink h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13" />
                <path d="M12 7c-1.5-3-5-3.5-5-1.2C7 7 9.5 7 12 7Zm0 0c1.5-3 5-3.5 5-1.2C17 7 14.5 7 12 7Z" />
              </svg>
            )}
          </span>
          <span className="min-w-0">
            <span className="text-ink block truncate text-base font-bold">{title}</span>
            <span className="text-muted-ink block text-xs font-semibold">
              {overBudget ? "Over budget" : `${count} ${count === 1 ? "gift" : "gifts"}`}
            </span>
          </span>
        </span>
        <span className="text-ink/80 line-clamp-2 text-sm leading-snug">{reason}</span>
        {tags.length > 0 && (
          <span className="mt-auto flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <span key={t} className="bg-soft text-ink rounded-full px-2 py-0.5 text-[11px] font-semibold">
                {t}
              </span>
            ))}
          </span>
        )}
      </motion.button>
    </motion.li>
  );
}

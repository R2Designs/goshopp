"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  BRIEF_FIELDS,
  CATEGORY_CHOICES,
  INTERESTS,
  OCCASIONS,
  RELATIONS,
  briefChips,
  briefFromParams,
  briefToParams,
  findOccasion,
  findRelation,
  hasBrief,
  parseAmount,
  parseGiftText,
  type BriefField,
  type GiftBrief,
} from "@/lib/giftBrief";
import { useSpeech } from "@/lib/useSpeech";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 260, damping: 30, mass: 0.9 } as const;

const EXAMPLES = [
  "my grandfather’s 80th birthday, under ₹5,000",
  "a housewarming gift for my boss",
  "my sister, who loves reading and coffee",
  "my brother’s wedding, around ₹10,000",
  "my 16-year-old nephew who’s into gaming",
];

/** The same ideas, short enough for a phone-width box. */
const SHORT_EXAMPLES = [
  "dad’s 60th birthday",
  "boss’s housewarming",
  "sister who reads",
  "brother’s wedding",
  "nephew into gaming",
];

/* ───────────────────────── Slot vocabulary ───────────────────────── */

/** Native autocomplete per blank: quiet help that doesn't crowd the box (no chips). */
const SLOT_OPTIONS: Partial<Record<BriefField, string[]>> = {
  who: [...new Set(RELATIONS.filter((r) => !["him", "her", "myself"].includes(r.id)).map((r) => r.label))],
  occasion: OCCASIONS.map((o) => o.label.toLowerCase()),
  category: CATEGORY_CHOICES.map((c) => c.label),
  budget: ["1,000", "2,500", "5,000", "10,000", "25,000", "1,000–2,500", "2,500–5,000", "5,000–10,000"],
  likes: INTERESTS.map((i) => i.label),
};

const SLOT_LABEL: Record<BriefField, string> = {
  who: "Who is the gift for?",
  ageFrom: "Their age, from",
  ageTo: "Their age, up to",
  occasion: "What’s the occasion?",
  category: "Any category in mind?",
  budget: "Budget in rupees",
  likes: "What do they love?",
};

/** Tidy a budget as typed ("5k" → "5,000", "2000-5000" → "2,000–5,000"). */
function tidyBudget(v: string): string {
  const parts = v
    .replace(/₹|rs\.?|inr|rupees?/gi, "")
    .split(/\s*(?:-|–|to)\s*/i)
    .map((p) => {
      const m = /^\s*([\d,.]+)\s*(k|l|lakh|lakhs|lac)?\s*$/i.exec(p);
      const n = m ? parseAmount(m[1], m[2]?.toLowerCase()) : null;
      return n ? n.toLocaleString("en-IN") : null;
    });
  if (parts.length === 1 && parts[0]) return parts[0];
  if (parts.length === 2 && parts[0] && parts[1]) return `${parts[0]}–${parts[1]}`;
  return v.trim();
}

/** Blanks that were edited apart from the free text: whatever the URL has that the text alone doesn't give. */
function overridesFor({ brief, text }: { brief: GiftBrief; text: string }): GiftBrief {
  if (!text) return brief;
  const fromText = parseGiftText(text);
  const o: GiftBrief = {};
  for (const f of BRIEF_FIELDS) if ((brief[f] ?? "") !== (fromText[f] ?? "")) o[f] = brief[f] ?? "";
  return o;
}

/* ───────────────────────── Slot ───────────────────────── */

type SlotProps = {
  field: BriefField;
  value: string;
  placeholder: string;
  /** Filled by reading the free text (not typed into the slot). */
  fromText: boolean;
  /** id of the blank's <datalist>, if it has one. */
  listId?: string;
  inputMode?: "text" | "numeric";
  maxLength?: number;
  inputRef: (el: HTMLInputElement | null) => void;
  onChange: (v: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
};

/**
 * One fill-in-the-blank: a real text input, dotted until filled, that grows
 * with its text. Each has a name that makes sense on its own for screen
 * readers ("Who is the gift for?"), since a sentence form is read field by field.
 */
function Slot({
  field,
  value,
  placeholder,
  fromText,
  listId,
  inputMode = "text",
  maxLength = 40,
  inputRef,
  onChange,
  onFocus,
  onBlur,
  onKeyDown,
}: SlotProps) {
  const filled = value.trim().length > 0;
  return (
    <span className="relative inline-grid max-w-full align-baseline">
      <span aria-hidden className="invisible col-start-1 row-start-1 px-1.5 font-semibold whitespace-pre">
        {value || placeholder}
      </span>
      <motion.span
        key={fromText ? value : "typed"}
        aria-hidden
        className={`col-start-1 row-start-1 -mx-0.5 rounded-lg ${filled ? "bg-blush" : ""}`}
        initial={fromText && filled ? { scale: 1.12, opacity: 0.4 } : false}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: EASE }}
      />
      <input
        ref={inputRef}
        value={value}
        size={1}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-label={SLOT_LABEL[field]}
        list={listId}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        inputMode={inputMode}
        enterKeyHint="search"
        maxLength={maxLength}
        className={`text-ink placeholder:text-muted-ink col-start-1 row-start-1 w-full min-w-[2ch] rounded-lg border-b-2 bg-transparent px-1.5 font-semibold transition-colors outline-none placeholder:font-medium focus:bg-white focus:shadow-[0_0_0_2px_var(--ink)] [&::-webkit-calendar-picker-indicator]:!hidden [&::-webkit-list-button]:!hidden ${
          filled ? "border-transparent" : "border-ink/45 border-dotted"
        }`}
      />
    </span>
  );
}

/* ───────────────────────── Gift finder ───────────────────────── */

type Props = {
  /** Called when results open or close, so the page can make room. */
  onSubmittedChange?: (submitted: boolean) => void;
  /** Called when the box grows into the fill-in-the-blanks sentence or shrinks back. */
  onExpandedChange?: (expanded: boolean) => void;
};

/**
 * The homepage's search-first gift finder.
 *
 * 1. A big box: type (or say) anything about the gift.
 * 2. As soon as you type, it grows a fill-in-the-blanks sentence. What you
 *    typed fills the blanks live; any blank can be edited (with native autocomplete).
 * 3. Submitting puts the brief in the URL (/?for=grandfather&occasion=…), the
 *    box shrinks to a summary and tailored gift ideas appear below.
 *
 * Keyboard: "/" focuses the box; Enter finds gifts; Tab moves between blanks;
 * ↓ opens a blank's autocomplete; Esc goes back to the text box.
 */
export function GiftFinder({ onSubmittedChange, onExpandedChange }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const fromUrl = useMemo(() => briefFromParams(new URLSearchParams(params.toString())), [params]);
  const submitted = hasBrief(fromUrl.brief) ? fromUrl.brief : null;

  const [text, setText] = useState(fromUrl.text);
  const [overrides, setOverrides] = useState<GiftBrief>(() => overridesFor(fromUrl));
  const [editing, setEditing] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [nudge, setNudge] = useState(false);
  const [exampleIndex, setExampleIndex] = useState(0);
  const [focused, setFocused] = useState(false);

  const textRef = useRef<HTMLTextAreaElement>(null);
  const slotRefs = useRef<Partial<Record<BriefField, HTMLInputElement | null>>>({});
  const voiceBase = useRef("");
  const listBase = useId();
  const hintId = useId();
  const statusId = useId();

  // When the URL changes (Back/Forward, a shared link), load that brief into the box.
  const urlKey = params.toString();
  const [lastUrl, setLastUrl] = useState(urlKey);
  if (urlKey !== lastUrl) {
    setLastUrl(urlKey);
    setText(fromUrl.text);
    setOverrides(overridesFor(fromUrl));
    setEditing(false);
  }

  const parsed = useMemo(() => parseGiftText(text), [text]);
  const brief = useMemo(() => {
    const b: GiftBrief = {};
    for (const f of BRIEF_FIELDS) {
      const v = overrides[f] !== undefined ? overrides[f] : parsed[f];
      if (v?.trim()) b[f] = v;
    }
    return b;
  }, [parsed, overrides]);

  const expanded = (!submitted || editing) && (text.trim().length > 0 || hasBrief(overrides));
  const compact = Boolean(submitted) && !editing;

  useEffect(() => onSubmittedChange?.(Boolean(submitted)), [submitted, onSubmittedChange]);
  useEffect(() => onExpandedChange?.(expanded), [expanded, onExpandedChange]);

  // Rotate the example in the placeholder while the box is empty and idle.
  useEffect(() => {
    if (text || focused || compact) return;
    const id = setInterval(() => setExampleIndex((i) => (i + 1) % EXAMPLES.length), 3200);
    return () => clearInterval(id);
  }, [text, focused, compact]);

  // "/" focuses the box from anywhere that isn't a text field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      if (compact) setEditing(true);
      requestAnimationFrame(() => textRef.current?.focus());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [compact]);

  // Grow the textarea with its text.
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [text, expanded, compact]);

  // Tell screen-reader users what we understood, once typing pauses.
  useEffect(() => {
    if (!text.trim()) return;
    const id = setTimeout(() => {
      const chips = briefChips(parsed);
      setAnnounce(chips.length ? `Understood: ${chips.map((c) => c.label).join(", ")}.` : "");
    }, 900);
    return () => clearTimeout(id);
  }, [parsed, text]);

  /** New text: fields it now names replace earlier edits to the same blank (latest wins). */
  const updateText = useCallback(
    (next: string) => {
      const before = parsed;
      const after = parseGiftText(next);
      setText(next);
      setNudge(false);
      setOverrides((o) => {
        const n = { ...o };
        for (const f of BRIEF_FIELDS) if (after[f] && after[f] !== before[f]) delete n[f];
        return n;
      });
    },
    [parsed],
  );

  const speech = useSpeech(
    useCallback(
      (heard: string, final: boolean) => {
        const base = voiceBase.current;
        updateText(base ? `${base} ${heard}` : heard);
        if (final) textRef.current?.focus();
      },
      [updateText],
    ),
  );

  const toggleMic = () => {
    if (speech.status === "listening") return speech.stop();
    if (compact) setEditing(true);
    voiceBase.current = text.trim();
    speech.start();
  };

  const setSlot = (patch: GiftBrief) => setOverrides((o) => ({ ...o, ...patch }));

  const submit = () => {
    if (speech.status === "listening") speech.stop();
    if (!hasBrief(brief)) {
      if (text.trim()) {
        // Nothing gift-shaped in it ("red smeg kettle"): run it as a normal product search.
        router.push(`/search?q=${encodeURIComponent(text.trim())}`);
        return;
      }
      setNudge(true);
      textRef.current?.focus();
      return;
    }
    const tidy = { ...brief, ...(brief.budget ? { budget: tidyBudget(brief.budget) } : {}) };
    const qs = briefToParams(tidy, text).toString();
    setEditing(false);
    (document.activeElement as HTMLElement | null)?.blur();
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (qs === urlKey) return;
    window.history.pushState(null, "", `/?${qs}`);
  };

  const startOver = () => {
    setText("");
    setOverrides({});
    setEditing(true);
    window.history.pushState(null, "", "/");
    requestAnimationFrame(() => textRef.current?.focus());
  };

  const slotKeyDown = (field: BriefField) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      textRef.current?.focus();
    } else if (e.key === "Backspace" && !(brief[field] ?? "") && field !== "who") {
      // Backspace in an empty blank hops back to the previous one.
      const order: BriefField[] = ["who", "ageFrom", "ageTo", "occasion", "category", "budget", "likes"];
      const prev = order[order.indexOf(field) - 1];
      if (prev) {
        e.preventDefault();
        slotRefs.current[prev]?.focus();
      }
    }
  };

  const slot = (field: BriefField, placeholder: string, extra?: Partial<SlotProps>) => (
    <Slot
      field={field}
      value={brief[field] ?? ""}
      placeholder={placeholder}
      fromText={overrides[field] === undefined && Boolean(parsed[field])}
      listId={SLOT_OPTIONS[field] ? `${listBase}-${field}` : undefined}
      inputRef={(el) => {
        slotRefs.current[field] = el;
      }}
      onChange={(v) => setSlot({ [field]: v })}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        if (field === "budget" && brief.budget) setSlot({ budget: tidyBudget(brief.budget) });
      }}
      onKeyDown={slotKeyDown(field)}
      {...extra}
    />
  );

  /* Sentence wording follows what's filled in. */
  const relation = brief.who ? findRelation(brief.who) : undefined;
  const noMy =
    /^(?:my|the|a|an|our|his|her|their)\b/i.test(brief.who ?? "") ||
    ["couple", "him", "her", "myself"].includes(relation?.id ?? "");
  const occasion = brief.occasion ? findOccasion(brief.occasion) : undefined;
  const forCouple = Boolean(
    occasion?.forCouple && relation && !["husband", "wife", "partner"].includes(relation.id),
  );
  const they = forCouple
    ? "They love"
    : relation?.gender === "him"
      ? "He loves"
      : relation?.gender === "her"
        ? "She loves"
        : "They love";
  // "for a housewarming", "for their birthday", "for Diwali": the article comes from the occasion.
  const occasionLead =
    occasion && brief.occasion?.trim().toLowerCase() === occasion.label.toLowerCase()
      ? (/^(a|an|their|the)\s/i.exec(occasion.phrase)?.[1] ?? "")
      : "";
  const agePh = relation ? [String(relation.ages[0]), String(relation.ages[1])] : ["age", "age"];

  const chips = briefChips(submitted ?? {});
  const listening = speech.status === "listening";

  return (
    <div className="relative z-30 w-full">
      <motion.form
        layout
        role="search"
        aria-label="Gift finder"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        transition={{ layout: SPRING }}
        className={`relative isolate mx-auto w-full p-[1.5px] text-left ${
          compact
            ? "max-w-[860px] rounded-[28px]"
            : expanded
              ? "max-w-[880px] rounded-[30px]"
              : "max-w-[820px] rounded-[30px]"
        }`}
        style={{ borderRadius: compact ? 28 : 30 }}
      >
        {/* Rotating pastel border, brighter while in use (same ring as the site's search pill). */}
        <motion.span
          layout
          aria-hidden
          className={`goshopp-ring absolute inset-0 -z-10 rounded-[inherit] transition-opacity duration-300 ${
            focused || expanded || listening ? "opacity-100" : "opacity-70"
          } ${listening ? "goshopp-ring-fast" : ""}`}
        />
        <span
          aria-hidden
          className={`goshopp-ring absolute -inset-1 -z-20 rounded-[inherit] blur-lg transition-opacity duration-300 ${
            focused || expanded || listening ? "opacity-40" : "opacity-0"
          }`}
        />

        <motion.div
          layout
          transition={{ layout: SPRING }}
          className={`relative rounded-[inherit] bg-white transition-shadow duration-300 ${
            focused || expanded
              ? "shadow-[0_18px_48px_-18px_rgba(0,0,0,0.35)]"
              : "shadow-[0_2px_10px_rgba(0,0,0,0.06)] hover:shadow-[0_6px_20px_-6px_rgba(0,0,0,0.18)]"
          }`}
        >
          {compact ? (
            /* ── Compact summary after searching ── */
            <motion.div
              key="compact"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 py-1.5 pr-1.5 pl-3 sm:pl-4"
            >
              <button
                type="button"
                onClick={() => {
                  setEditing(true);
                  requestAnimationFrame(() => textRef.current?.focus());
                }}
                className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto rounded-2xl py-1 text-left"
                aria-label={`Edit gift search: ${chips.map((c) => c.label).join(", ")}`}
              >
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className="text-ink mr-1 h-4 w-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                >
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="m16 16 4.5 4.5" />
                </svg>
                {chips.map((c, i) => (
                  <motion.span
                    key={c.field}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.3, ease: EASE }}
                    className="bg-soft text-ink shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold whitespace-nowrap"
                  >
                    {c.label}
                  </motion.span>
                ))}
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-hidden
                onClick={() => {
                  setEditing(true);
                  requestAnimationFrame(() => textRef.current?.focus());
                }}
                className="text-ink hover:bg-soft grid h-10 shrink-0 place-items-center rounded-full px-3 text-sm font-semibold"
              >
                <span className="hidden sm:inline">Edit</span>
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 sm:hidden"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 20h4L19 9l-4-4L4 16z" />
                  <path d="m13.5 6.5 4 4" />
                </svg>
              </button>
              <button
                type="button"
                onClick={startOver}
                className="goshopp-button hidden h-10 shrink-0 rounded-full px-4 text-sm font-semibold sm:block"
              >
                New search
              </button>
            </motion.div>
          ) : (
            <>
              {/* ── Free text + mic + search ── */}
              <div
                className={`flex items-start gap-2 ${expanded ? "px-2 pt-2 pb-2 sm:px-4 sm:pt-4 sm:pb-4" : "py-1.5 pr-1.5 pl-2"}`}
              >
                <label className="relative min-w-0 flex-1 cursor-text px-2 py-1.5 sm:px-4">
                  <span className="sr-only">Describe the gift you’re looking for</span>
                  <textarea
                    ref={textRef}
                    rows={1}
                    value={text}
                    onChange={(e) => updateText(e.target.value.replace(/\n/g, " "))}
                    onFocus={() => {
                      setFocused(true);
                    }}
                    onBlur={() => setFocused(false)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        submit();
                      } else if (e.key === "Escape") {
                        if (editing && submitted) setEditing(false);
                      } else if (
                        e.key === "ArrowDown" &&
                        expanded &&
                        e.currentTarget.selectionStart === text.length
                      ) {
                        // Down from the end of the text jumps into the first blank.
                        e.preventDefault();
                        slotRefs.current.who?.focus();
                      }
                    }}
                    aria-describedby={`${hintId} ${statusId}`}
                    autoComplete="off"
                    enterKeyHint="search"
                    spellCheck
                    maxLength={200}
                    className={`text-ink block w-full resize-none overflow-hidden bg-transparent leading-snug font-medium outline-none ${
                      expanded
                        ? "min-h-[32px] text-[17px] sm:text-xl"
                        : "min-h-[44px] py-[9px] text-base sm:min-h-[48px] sm:py-[10px] sm:text-lg"
                    }`}
                    style={{ outline: "none" }}
                  />
                  {!text && (
                    <span
                      aria-hidden
                      className={`text-muted-ink pointer-events-none absolute inset-x-2 top-1.5 flex items-center gap-[0.3em] overflow-hidden whitespace-nowrap sm:inset-x-4 ${
                        expanded
                          ? "h-[32px] text-[17px] sm:text-xl"
                          : "h-[44px] text-base sm:h-[48px] sm:text-lg"
                      }`}
                    >
                      {listening ? (
                        "Listening…"
                      ) : (
                        <>
                          <span className="shrink-0 max-[380px]:hidden">Try</span>
                          <span className="relative inline-flex h-[1.4em] min-w-0 overflow-hidden">
                            <AnimatePresence mode="popLayout" initial={false}>
                              <motion.span
                                key={exampleIndex}
                                initial={{ y: "100%", opacity: 0 }}
                                animate={{ y: "0%", opacity: 1 }}
                                exit={{ y: "-100%", opacity: 0 }}
                                transition={{ duration: 0.45, ease: EASE }}
                                className="text-ink/80 truncate font-semibold"
                              >
                                <span className="hidden sm:inline">“{EXAMPLES[exampleIndex]}”</span>
                                <span className="sm:hidden">“{SHORT_EXAMPLES[exampleIndex % SHORT_EXAMPLES.length]}”</span>
                              </motion.span>
                            </AnimatePresence>
                          </span>
                        </>
                      )}
                    </span>
                  )}
                </label>

                {speech.supported && (
                  <motion.button
                    type="button"
                    onClick={toggleMic}
                    whileTap={{ scale: 0.9 }}
                    aria-pressed={listening}
                    aria-label={listening ? "Stop voice input" : "Search by voice"}
                    title={listening ? "Stop listening" : "Search by voice"}
                    className={`relative mt-0.5 grid h-11 w-10 shrink-0 place-items-center rounded-full transition-colors sm:h-12 sm:w-12 ${
                      listening ? "bg-blush text-ink" : "text-ink hover:bg-soft"
                    }`}
                  >
                    {listening && (
                      <>
                        <motion.span
                          aria-hidden
                          className="bg-rose absolute inset-0 rounded-full"
                          initial={{ scale: 1, opacity: 0.5 }}
                          animate={{ scale: 1.6, opacity: 0 }}
                          transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
                        />
                        <motion.span
                          aria-hidden
                          className="bg-lavande absolute inset-0 rounded-full"
                          initial={{ scale: 1, opacity: 0.5 }}
                          animate={{ scale: 1.4, opacity: 0 }}
                          transition={{ duration: 1.4, delay: 0.5, repeat: Infinity, ease: "easeOut" }}
                        />
                      </>
                    )}
                    <svg
                      aria-hidden
                      viewBox="0 0 24 24"
                      className="relative h-[22px] w-[22px]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="9" y="3" width="6" height="11.5" rx="3" />
                      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
                    </svg>
                  </motion.button>
                )}

                <motion.button
                  type="submit"
                  layout
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.93 }}
                  aria-label="Find gifts"
                  className="group/btn relative mt-0.5 flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full bg-[#111] px-3 text-[15px] font-semibold text-white sm:h-12 sm:min-w-12 sm:px-3.5"
                >
                  <span
                    aria-hidden
                    className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full"
                  />
                  <svg
                    aria-hidden
                    viewBox="0 0 24 24"
                    className="relative h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.6}
                    strokeLinecap="round"
                  >
                    <circle cx="11" cy="11" r="6.5" />
                    <path d="m16 16 4.5 4.5" />
                  </svg>
                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.span
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: "auto", opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="relative hidden overflow-hidden pr-1 whitespace-nowrap sm:block"
                      >
                        Find gifts
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>

              {/* ── Fill-in-the-blanks sentence ── */}
              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.div
                    key="guided"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <fieldset className="border-line mx-3 min-w-0 border-t px-1 pt-5 pb-4 sm:mx-6 sm:px-3 sm:pt-7 sm:pb-5">
                      <legend className="sr-only">Gift details. Fill in any blanks; all are optional.</legend>
                      <p
                        className="text-muted-ink mb-3 text-xs font-bold tracking-[0.08em] uppercase"
                        aria-hidden
                      >
                        {hasBrief(parsed)
                          ? "Here’s what we understood. Edit any blank"
                          : "Or fill in the blanks"}
                      </p>
                      <p className="text-ink/80 text-base leading-[2.15] sm:text-xl sm:leading-[2.5]">
                        I want to buy a gift for {noMy ? "" : "my "}
                        {slot("who", "grandfather")}, aged{" "}
                        {slot("ageFrom", agePh[0], { inputMode: "numeric", maxLength: 3 })} to{" "}
                        {slot("ageTo", agePh[1], { inputMode: "numeric", maxLength: 3 })}, for{" "}
                        {occasionLead && `${occasionLead} `}
                        {slot("occasion", "an occasion")}, in {slot("category", "any category")}, with a
                        budget of ₹{slot("budget", "5,000", { maxLength: 24 })}. {they}{" "}
                        {slot("likes", "anything")}.
                      </p>
                      {/* Native autocomplete lists for the blanks (no chips, so the box stays calm). */}
                      {(Object.entries(SLOT_OPTIONS) as [BriefField, string[]][]).map(([field, options]) => (
                        <datalist key={field} id={`${listBase}-${field}`}>
                          {options.map((o) => (
                            <option key={o} value={o} />
                          ))}
                        </datalist>
                      ))}
                    </fieldset>
                    <div className="text-muted-ink flex items-center justify-between gap-3 px-6 pb-5 text-xs sm:px-9 sm:pb-6">
                      <p className="hidden items-center gap-3 sm:flex">
                        <span>
                          <kbd className="border-line rounded border px-1 font-sans">Tab</kbd> next blank
                        </span>
                        <span>
                          <kbd className="border-line rounded border px-1 font-sans">Enter</kbd> find gifts
                        </span>
                      </p>
                      <p className="sm:hidden">Every blank is optional.</p>
                      {(text || hasBrief(overrides)) && (
                        <button
                          type="button"
                          onClick={() => {
                            setText("");
                            setOverrides({});
                            textRef.current?.focus();
                          }}
                          className="text-ink rounded-full px-2 py-1 font-semibold underline underline-offset-4"
                        >
                          Clear all
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </motion.div>
      </motion.form>

      {/* Status for voice and empty submits (also read out by screen readers). */}
      <p id={statusId} role="status" aria-live="polite" className="sr-only">
        {listening ? "Listening. Describe who the gift is for." : ""} {speech.error ?? ""} {announce}
      </p>
      <AnimatePresence>
        {(speech.error || nudge) && !compact && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-ink mx-auto mt-3 w-fit rounded-full bg-white/85 px-4 py-1.5 text-sm font-medium shadow-sm backdrop-blur"
          >
            {speech.error ?? "Tell us who it’s for, or the occasion, to get started."}
          </motion.p>
        )}
      </AnimatePresence>

      <p id={hintId} className="sr-only">
        Describe the person and the occasion in your own words, for example, {EXAMPLES[0]}. Press Enter to
        find gifts.
      </p>
    </div>
  );
}

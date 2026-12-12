"use client";

import { useEffect, useRef, useState } from "react";
import { clipPoster, clipSources, clipsFor, type HeroClip } from "@/lib/heroClips";

/** Longest a single clip stays on screen before the next one fades in. */
const MAX_CLIP_SECONDS = 18;
const FADE_MS = 900;

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Skip video for reduced motion and data-saver / very slow connections. */
function videoAllowed(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
    .connection;
  if (c?.saveData || /(^|-)2g$/.test(c?.effectiveType ?? "")) return false;
  return true;
}

/**
 * The hero backdrop: tall panels separated by white gaps, with one long,
 * shuffled playlist of shopping and luxury footage playing through them.
 * Two <video> elements take turns so each clip crossfades into the next,
 * which is already buffered. Muted, inline, never in the tab order; paused
 * when the hero is off screen or the tab is hidden. With reduced motion or
 * data saver on, a still frame shows instead.
 */
export function HeroVideo({ compact = false }: { compact?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const vidA = useRef<HTMLVideoElement>(null);
  const vidB = useRef<HTMLVideoElement>(null);
  // Server and first paint use the wide list unshuffled so hydration matches;
  // the browser then picks the list for its screen and shuffles it.
  const [order, setOrder] = useState<HeroClip[]>(() => clipsFor(false));
  const [enabled, setEnabled] = useState(false);
  const [front, setFront] = useState(0);
  const pos = useRef(0); // index into `order` of the clip on the front video
  const visible = useRef(true);
  const switching = useRef(false);

  useEffect(() => {
    // Decided in the browser only; the server renders the still frame.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrder(shuffle(clipsFor(window.matchMedia("(max-width: 640px)").matches)));
    setEnabled(videoAllowed());
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const [a, b] = [vidA.current, vidB.current];
    if (!a || !b) return;
    const clipAt = (p: number) => order[p % order.length];
    // Point a video at the clip at playlist position p, lightest file first.
    const load = (v: HTMLVideoElement, p: number) => {
      v.dataset.pos = String(p);
      v.dataset.try = "0";
      v.src = clipSources(clipAt(p))[0];
      v.load();
    };

    load(a, 0);
    load(b, 1);
    b.preload = "auto";
    pos.current = 0;
    let frontIdx = 0;

    const play = (v: HTMLVideoElement) => {
      if (visible.current && !document.hidden) v.play().catch(() => {});
    };

    const advance = () => {
      if (switching.current) return;
      switching.current = true;
      const cur = frontIdx === 0 ? a : b;
      const nxt = frontIdx === 0 ? b : a;
      nxt.currentTime = 0;
      play(nxt);
      frontIdx = 1 - frontIdx;
      setFront(frontIdx);
      pos.current += 1;
      // Once the old clip has faded out, load the one after next into it.
      setTimeout(() => {
        cur.pause();
        load(cur, pos.current + 1);
        switching.current = false;
      }, FADE_MS + 50);
    };

    const onTime = (e: Event) => {
      const v = e.currentTarget as HTMLVideoElement;
      if (v !== (frontIdx === 0 ? a : b)) return;
      if (v.currentTime > MAX_CLIP_SECONDS || (v.duration && v.duration - v.currentTime < FADE_MS / 1000))
        advance();
    };
    const onEnded = (e: Event) => {
      if (e.currentTarget === (frontIdx === 0 ? a : b)) advance();
    };
    // A clip that won't load is skipped; if several fail in a row (offline,
    // CDN down), stop trying and leave the still frame.
    let failures = 0;
    const onPlaying = () => {
      failures = 0;
    };
    const onError = (e: Event) => {
      const v = e.currentTarget as HTMLVideoElement;
      if (!v.getAttribute("src")) return;
      // Try the clip's next file (e.g. the full-size one if 720p is missing).
      const sources = clipSources(clipAt(Number(v.dataset.pos)));
      const next = Number(v.dataset.try) + 1;
      if (next < sources.length) {
        v.dataset.try = String(next);
        v.src = sources[next];
        v.load();
        if (v === (frontIdx === 0 ? a : b)) play(v);
        return;
      }
      failures += 1;
      if (failures >= 4) {
        setEnabled(false);
        return;
      }
      if (v === (frontIdx === 0 ? a : b)) advance();
      else {
        pos.current += 1;
        load(v, pos.current + 1);
      }
    };
    for (const v of [a, b]) {
      v.addEventListener("timeupdate", onTime);
      v.addEventListener("ended", onEnded);
      v.addEventListener("error", onError);
      v.addEventListener("playing", onPlaying);
    }
    play(a);

    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      const v = frontIdx === 0 ? a : b;
      if (entry.isIntersecting) play(v);
      else v.pause();
    });
    if (wrap.current) io.observe(wrap.current);
    const onVis = () => {
      const v = frontIdx === 0 ? a : b;
      if (document.hidden) v.pause();
      else play(v);
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      for (const v of [a, b]) {
        v.removeEventListener("timeupdate", onTime);
        v.removeEventListener("ended", onEnded);
        v.removeEventListener("error", onError);
        v.removeEventListener("playing", onPlaying);
        v.pause();
        v.removeAttribute("src");
        v.load();
      }
    };
  }, [enabled, order]);

  const poster = clipPoster(order[0]);

  return (
    <div ref={wrap} aria-hidden className="absolute inset-0 -z-10 overflow-hidden rounded-[28px]">
      {/* Pastel fallback if footage can't load (offline, blocked CDN). */}
      <div className="goshopp-gradient absolute inset-0" />
      {/* Still frame: shown until the video starts, and instead of it with reduced motion. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      {enabled && (
        <>
          <video
            ref={vidA}
            muted
            playsInline
            disablePictureInPicture
            disableRemotePlayback
            preload="auto"
            tabIndex={-1}
            className="absolute inset-0 h-full w-full object-cover transition-opacity ease-in-out"
            style={{ opacity: front === 0 ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
          />
          <video
            ref={vidB}
            muted
            playsInline
            disablePictureInPicture
            disableRemotePlayback
            preload="metadata"
            tabIndex={-1}
            className="absolute inset-0 h-full w-full object-cover transition-opacity ease-in-out"
            style={{ opacity: front === 1 ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
          />
        </>
      )}
      {/* Soft wash so the white search card always reads clearly. */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/20" />
      {!compact && (
        <span className="absolute left-4 bottom-3 text-[10px] font-medium tracking-wide text-white/70">
          Video: Pexels
        </span>
      )}
      {/* White gaps that split the footage into panels: 4 on wide screens, 2 on phones. */}
      {!compact &&
        [25, 50, 75].map((at) => (
          <span
            key={at}
            className={`absolute inset-y-0 w-3 -translate-x-1/2 bg-white sm:w-5 lg:block lg:w-6 ${at === 50 ? "" : "hidden"}`}
            style={{ left: `${at}%` }}
          />
        ))}
    </div>
  );
}

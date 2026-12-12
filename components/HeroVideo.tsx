"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Blurred party and shopping montage, rebuilt by scripts/hero-reel.sh:
 * a wide cut for desktop and a tall cut for phones, ~2.5 MB each.
 */
const REEL = { wide: "/hero/party-reel", tall: "/hero/party-reel-tall" };
const PHONE = "(max-width: 640px)";

/** Skip video for reduced motion and data-saver / very slow connections. */
function videoAllowed(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
    .connection;
  if (c?.saveData || /(^|-)2g$/.test(c?.effectiveType ?? "")) return false;
  return true;
}

/**
 * The hero backdrop: tall panels separated by white gaps, with a short,
 * softly blurred montage of parties and shopping looping through them.
 * One small self-hosted file (~2.5 MB), muted, inline, never in the tab
 * order; paused when the hero is off screen or the tab is hidden. With
 * reduced motion or data saver on, a still frame shows instead.
 */
export function HeroVideo({ compact = false }: { compact?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reel, setReel] = useState(REEL.wide);

  useEffect(() => {
    // Decided in the browser only; the server renders the still frame.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReel(window.matchMedia(PHONE).matches ? REEL.tall : REEL.wide);
    setEnabled(videoAllowed());
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!enabled || !v) return;
    let visible = true;
    const sync = () => {
      if (visible && !document.hidden) v.play().catch(() => {});
      else v.pause();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    if (wrap.current) io.observe(wrap.current);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      v.pause();
    };
  }, [enabled]);

  return (
    <div ref={wrap} aria-hidden className="absolute inset-0 -z-10 overflow-hidden rounded-[28px]">
      {/* Pastel fallback if the footage can't load. */}
      <div className="goshopp-gradient absolute inset-0" />
      {!failed && (
        <picture>
          <source media={PHONE} srcSet={`${REEL.tall}.jpg`} />
          <img
            src={`${REEL.wide}.jpg`}
            alt=""
            onError={() => setFailed(true)}
            className="absolute inset-0 h-full w-full scale-105 object-cover"
          />
        </picture>
      )}
      {enabled && !failed && (
        <video
          ref={video}
          src={`${reel}.mp4`}
          poster={`${reel}.jpg`}
          muted
          loop
          playsInline
          autoPlay
          disablePictureInPicture
          disableRemotePlayback
          preload="auto"
          tabIndex={-1}
          onError={() => setFailed(true)}
          // Slight zoom hides the soft edges the blur leaves at the frame border.
          className="absolute inset-0 h-full w-full scale-105 object-cover"
        />
      )}
      {/* Soft wash so the white search card always reads clearly. */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />
      {!compact && (
        <span className="absolute bottom-3 left-4 text-[10px] font-medium tracking-wide text-white/70">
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

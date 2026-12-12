"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/* The Web Speech API isn't in TypeScript's DOM lib yet; this is the part we use. */
type SpeechResultList = ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
type SpeechEvent = { resultIndex: number; results: SpeechResultList };
type SpeechErrorEvent = { error: string };
interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: SpeechEvent) => void) | null;
  onerror: ((e: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => Recognition;

function getCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const noop = () => () => {};

export type SpeechStatus = "idle" | "listening" | "error";

/**
 * Voice input with the browser's own speech recognition (Chrome, Edge, Safari;
 * not Firefox, where `supported` is false and the mic button stays hidden).
 * Indian English, interim results, stops by itself after a pause.
 *
 * `onText(transcript, final)` gets the words heard so far in this session.
 */
export function useSpeech(onText: (text: string, final: boolean) => void) {
  // Known only in the browser; false during server render, so the button appears after hydration.
  const supported = useSyncExternalStore(
    noop,
    () => getCtor() !== null,
    () => false,
  );
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Recognition | null>(null);
  const cb = useRef(onText);
  useEffect(() => {
    cb.current = onText;
  }, [onText]);

  const stop = useCallback(() => {
    rec.current?.stop();
  }, []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor) return;
    rec.current?.abort();
    const r = new Ctor();
    r.lang = "en-IN";
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      let text = "";
      let final = true;
      for (let i = 0; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
        if (!e.results[i].isFinal) final = false;
      }
      cb.current(text.trim(), final);
    };
    r.onerror = (e) => {
      const messages: Record<string, string> = {
        "not-allowed": "Microphone access is blocked. Allow it in your browser, or type instead.",
        "service-not-allowed": "Voice input isn’t available in this browser. Please type instead.",
        "no-speech": "We didn’t catch that. Tap the mic and try again.",
        "audio-capture": "No microphone found. Please type instead.",
        network: "Voice input needs an internet connection.",
      };
      if (e.error === "aborted") return;
      setError(messages[e.error] ?? "Voice input stopped. Please try again or type instead.");
      setStatus("error");
    };
    r.onend = () => {
      setStatus((s) => (s === "listening" ? "idle" : s));
      rec.current = null;
    };
    rec.current = r;
    setError(null);
    setStatus("listening");
    try {
      r.start();
    } catch {
      setStatus("idle");
    }
  }, []);

  useEffect(() => () => rec.current?.abort(), []);

  return { supported, status, error, start, stop, clearError: () => setError(null) };
}

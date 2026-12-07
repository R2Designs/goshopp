/**
 * Music engines for the ambient player.
 *  - TrackEngine: plays /public/audio tracks from tracks.json with 2s crossfades.
 *  - LofiEngine:  a generated Tone.js café loop, used when no tracks exist.
 * Both expose the same small interface.
 */

import trackManifest from "../../public/audio/tracks.json";

export interface Track {
  title: string;
  artist: string;
  src: string;
  license: string;
}

export interface MusicEngine {
  /** Start or resume playback (call from a user gesture where possible). */
  play(): Promise<void>;
  pause(): void;
  isPlaying(): boolean;
  /** 0–1, already including the user's mute state. */
  setVolume(v: number): void;
  title(): string;
  /** Called when the title or audio context state changes. */
  onChange(cb: () => void): void;
  dispose(): void;
}

const FADE_MS = 2000;
/** The generated loop sits quietly under everything: master ≈ 0.25 at full slider. */
const LOFI_MASTER = 0.25;

/* ───────────────────────── Licensed tracks ───────────────────────── */

class TrackEngine implements MusicEngine {
  private a = new Audio();
  private b = new Audio();
  private current = this.a;
  private index = 0;
  private volume = 0.8;
  private playing = false;
  private fading = false;
  private listeners: (() => void)[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(private tracks: Track[]) {
    for (const el of [this.a, this.b]) {
      el.preload = "auto";
      el.crossOrigin = "anonymous";
    }
    this.current.src = tracks[0].src;
  }

  title() {
    const t = this.tracks[this.index];
    return `${t.title} · ${t.artist}`;
  }

  isPlaying() {
    return this.playing && !this.current.paused;
  }

  onChange(cb: () => void) {
    this.listeners.push(cb);
  }

  async play() {
    this.playing = true;
    this.current.volume = 0;
    await this.current.play();
    this.ramp(this.current, this.volume, FADE_MS / 2);
    // Watch for the end of the track to start the crossfade.
    this.timer ??= setInterval(() => this.tick(), 250);
  }

  pause() {
    this.playing = false;
    const el = this.current;
    this.ramp(el, 0, 600, () => el.pause());
  }

  setVolume(v: number) {
    this.volume = v;
    if (!this.fading) this.current.volume = this.playing ? v : 0;
  }

  dispose() {
    if (this.timer) clearInterval(this.timer);
    this.a.pause();
    this.b.pause();
  }

  private tick() {
    const el = this.current;
    if (!this.playing || this.fading || !el.duration) return;
    if (el.duration - el.currentTime <= FADE_MS / 1000) this.crossfade();
  }

  private crossfade() {
    this.fading = true;
    const from = this.current;
    const to = from === this.a ? this.b : this.a;
    this.index = (this.index + 1) % this.tracks.length;
    to.src = this.tracks[this.index].src;
    to.volume = 0;
    void to.play().catch(() => undefined);
    this.ramp(from, 0, FADE_MS, () => from.pause());
    this.ramp(to, this.volume, FADE_MS, () => {
      this.fading = false;
    });
    this.current = to;
    this.listeners.forEach((l) => l());
  }

  private ramp(el: HTMLAudioElement, target: number, ms: number, done?: () => void) {
    const start = el.volume;
    const t0 = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      el.volume = Math.max(0, Math.min(1, start + (target - start) * k));
      if (k < 1) requestAnimationFrame(step);
      else done?.();
    };
    requestAnimationFrame(step);
  }
}

/* ───────────────────────── Generated lo-fi loop ───────────────────────── */

class LofiEngine implements MusicEngine {
  private ready: Promise<void> | null = null;
  private context: AudioContext | null = null;
  private toneContext: import("tone").Context | null = null;
  private transport: ReturnType<typeof import("tone").getTransport> | null = null;
  private master: import("tone").Gain | null = null;
  private volume = 0.8;
  private wantPlaying = false;
  private listeners: (() => void)[] = [];
  private disposers: (() => void)[] = [];

  private notify = () => this.listeners.forEach((listener) => listener());

  title() {
    return "Café lo-fi · generated";
  }

  isPlaying() {
    return this.wantPlaying && this.master !== null && this.context?.state === "running";
  }

  onChange(cb: () => void) {
    this.listeners.push(cb);
  }

  private async build(context: AudioContext) {
    const Tone = await import("tone");
    if (this.context !== context) return;
    this.toneContext = new Tone.Context(context);
    Tone.setContext(this.toneContext);
    const transport = Tone.getTransport();
    transport.bpm.value = 72;
    transport.swing = 0.28;
    transport.swingSubdivision = "8n";

    const master = new Tone.Gain(0).toDestination();
    const lowpass = new Tone.Filter({ frequency: 1500, type: "lowpass", rolloff: -24 }).connect(master);
    const reverb = new Tone.Reverb({ decay: 3.8, wet: 0.28 }).connect(lowpass);
    await reverb.ready;
    if (this.context !== context) {
      [reverb, lowpass, master].forEach((node) => node.dispose());
      return;
    }

    // Soft electric piano: a gentle FM patch with slow release.
    const keys = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 3,
      modulationIndex: 2.2,
      oscillator: { type: "sine" },
      envelope: { attack: 0.03, decay: 1.4, sustain: 0.25, release: 2.8 },
      modulation: { type: "sine" },
      modulationEnvelope: { attack: 0.01, decay: 0.6, sustain: 0.1, release: 1.2 },
    }).connect(reverb);
    keys.volume.value = -13;

    const bass = new Tone.MonoSynth({
      oscillator: { type: "triangle" },
      envelope: { attack: 0.03, decay: 0.5, sustain: 0.5, release: 1.2 },
      filterEnvelope: { attack: 0.02, decay: 0.3, sustain: 0.4, baseFrequency: 140, octaves: 1.4 },
    }).connect(lowpass);
    bass.volume.value = -15;

    // Brushed hats + a very soft kick for a slow lo-fi pulse.
    const hat = new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.002, decay: 0.06, sustain: 0 },
    });
    const hatFilter = new Tone.Filter(7000, "highpass").connect(master);
    hat.connect(hatFilter);
    hat.volume.value = -34;
    const kick = new Tone.MembraneSynth({
      pitchDecay: 0.04,
      octaves: 4,
      envelope: { attack: 0.001, decay: 0.35, sustain: 0 },
    }).connect(lowpass);
    kick.volume.value = -22;

    // Vinyl crackle: quiet filtered noise bed plus random pops.
    const crackleBed = new Tone.Noise("pink");
    const crackleFilter = new Tone.Filter({ frequency: 2600, type: "bandpass", Q: 0.6 });
    const crackleGain = new Tone.Gain(0.045).connect(master);
    crackleBed.chain(crackleFilter, crackleGain);
    const pop = new Tone.NoiseSynth({
      noise: { type: "brown" },
      envelope: { attack: 0.001, decay: 0.012, sustain: 0 },
    }).connect(crackleGain);
    pop.volume.value = -6;

    const chords: [string, string[], string][] = [
      ["0:0", ["F3", "A3", "C4", "E4"], "F2"], // Fmaj7
      ["1:0", ["E3", "G3", "B3", "D4"], "E2"], // Em7
      ["2:0", ["D3", "F3", "A3", "C4"], "D2"], // Dm7
      ["3:0", ["C3", "E3", "G3", "B3"], "C2"], // Cmaj7
    ];
    const part = new Tone.Part(
      (time, [notes, root]: [string[], string]) => {
        keys.triggerAttackRelease(notes, "1m", time, 0.55);
        // A softer re-strike on the "and" of three for movement.
        keys.triggerAttackRelease(
          notes.slice(1),
          "4n",
          time + Tone.Time("2n").toSeconds() + Tone.Time("8n").toSeconds(),
          0.3,
        );
        bass.triggerAttackRelease(root, "2n", time, 0.7);
        bass.triggerAttackRelease(root, "8n", time + Tone.Time("2n.").toSeconds(), 0.45);
      },
      chords.map(([t, n, r]) => [t, [n, r]] as [string, [string[], string]]),
    );
    part.loop = true;
    part.loopEnd = "4m";

    const hats = new Tone.Loop(
      (time) => hat.triggerAttackRelease("16n", time, 0.4 + Math.random() * 0.3),
      "8n",
    );
    const kicks = new Tone.Loop((time) => kick.triggerAttackRelease("C1", "8n", time, 0.6), "2n");
    const pops = new Tone.Loop((time) => {
      if (Math.random() < 0.35) pop.triggerAttackRelease("64n", time + Math.random() * 0.2);
    }, "8n");

    part.start(0);
    hats.start("0:0:2");
    kicks.start(0);
    pops.start(0);
    crackleBed.start();

    this.transport = transport;
    this.master = master;
    this.disposers.push(() => {
      transport.stop();
      transport.cancel();
      [
        part,
        hats,
        kicks,
        pops,
        crackleBed,
        pop,
        keys,
        bass,
        hat,
        hatFilter,
        kick,
        crackleFilter,
        crackleGain,
        reverb,
        lowpass,
        master,
      ].forEach((n) => n.dispose());
    });
  }

  async play() {
    this.wantPlaying = true;
    if (!this.context) {
      const Audio =
        window.AudioContext ??
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Audio) throw new Error("Web Audio is unavailable");
      this.context = new Audio();
      this.context.addEventListener("statechange", this.notify);
    }

    const context = this.context;
    // Safari requires resume() in the trusted tap or key event, before any import or other await.
    if (context.state !== "running") await context.resume();
    if (this.context !== context || !this.wantPlaying) return;
    this.ready ??= this.build(context).catch((err: unknown) => {
      if (this.context === context) this.dispose();
      throw err;
    });
    await this.ready;
    if (this.context !== context || !this.wantPlaying || context.state !== "running") return;
    this.transport?.start();
    this.master?.gain.rampTo(LOFI_MASTER * this.volume, FADE_MS / 1000);
    this.notify();
  }

  pause() {
    const master = this.master;
    this.wantPlaying = false;
    if (!master) return;
    master.gain.rampTo(0, 0.6);
    const transport = this.transport;
    setTimeout(() => {
      if (!this.wantPlaying && this.transport === transport) transport?.pause();
    }, 700);
  }

  setVolume(v: number) {
    this.volume = v;
    if (this.wantPlaying) this.master?.gain.rampTo(LOFI_MASTER * v, 0.25);
  }

  dispose() {
    this.wantPlaying = false;
    this.context?.removeEventListener("statechange", this.notify);
    this.disposers.forEach((d) => d());
    if (this.toneContext) this.toneContext.dispose();
    else void this.context?.close().catch(() => undefined);
    this.context = null;
    this.toneContext = null;
    this.master = null;
    this.transport = null;
    this.ready = null;
    this.disposers = [];
  }
}

/** Use licensed tracks when the manifest lists any, otherwise the generated loop. */
export function createEngine(): MusicEngine {
  const list: unknown = trackManifest;
  const tracks = Array.isArray(list)
    ? (list as Track[]).filter((t) => t && typeof t.src === "string" && typeof t.title === "string")
    : [];
  return tracks.length ? new TrackEngine(tracks) : new LofiEngine();
}

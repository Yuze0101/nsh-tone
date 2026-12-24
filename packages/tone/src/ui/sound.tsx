/**
 * ToneSoundProvider — Tone UI's micro-sound feedback layer on NSH `Sound`.
 *
 * A single provider mounted at the app root configures the shared
 * `toneSound` controller: the six semantic palette tones (`click`, `toggle`,
 * `open`, `close`, `success`, `error`) are synthesized in memory as tiny
 * 22.05 kHz 16-bit mono WAV clips (no binary assets to ship) and decoded
 * through `Sound.load`; custom sources (asset path, URL, data: or encoded
 * bytes) override any name. Playback goes through NSH `Sound.play` with
 * clamped master/per-call volume (0–1) and rate (0.5–2). Where
 * `Sound.available()` is false, loading rejects or a sound fails to decode,
 * the provider degrades quietly: it records the error for `error()` /
 * `onError`, skips failed sounds and never throws into UI handlers.
 * Unmounting stops and frees every decoded sound.
 */
import { Sound, cleanup, context, effect, signal, type JSX } from "nsh";
import { read as readLive, type Live } from "../looks";

/** The six built-in micro-sound names. */
export const TONE_SOUND_NAMES = ["click", "toggle", "open", "close", "success", "error"] as const;

export type ToneSoundName = (typeof TONE_SOUND_NAMES)[number];

/** A bundled asset path, URL, `data:`/`file:` URI, or encoded audio bytes. */
export type ToneSoundSource = string | Uint8Array;

export type ToneSoundOverrides = Partial<Record<ToneSoundName, ToneSoundSource>>;

export interface ToneSoundPlayOptions {
  /** Per-play volume 0–1, multiplied by the master volume (default 1, clamped). */
  volume?: number;
  /** Per-play rate 0.5–2 (default 1, clamped); pitch follows. */
  rate?: number;
}

export interface ToneSoundPlayEvent {
  name: ToneSoundName;
  /** Effective volume after master × per-play, 0–1. */
  volume: number;
  /** Effective rate, 0.5–2. */
  rate: number;
}

export interface ToneSoundError {
  /** Palette name whose load or play failed, when known. */
  name?: ToneSoundName;
  /** NSH error code (`ERR_ACCESS_DENIED`, `"decode"`, `"network"`, …) or `"unknown"`. */
  code: string;
  message: string;
}

export interface ToneSoundController {
  /**
   * Plays a palette tone. Returns true when the sound was already decoded and
   * played synchronously. Returns false when disabled, silent, unavailable,
   * failed, or when the sound was not preloaded yet (the load starts and the
   * play runs once it resolves, if still enabled).
   */
  play(name: ToneSoundName, options?: ToneSoundPlayOptions): boolean;
  /** Stops one decoded tone, or all of them when `name` is omitted. */
  stop(name?: ToneSoundName): void;
  /** Checks availability and loads every palette sound not loaded or failed yet. */
  preload(): Promise<void>;
  /** Turns micro-sound feedback on or off; turning it off stops loaded sounds. */
  setEnabled(enabled: boolean): void;
  /** Reactive master enable state (default true). */
  enabled(): boolean;
  /** Sets the master volume 0–1 (clamped; non-finite values ignored). */
  setVolume(volume: number): void;
  /** Reactive master volume, 0–1 (default 1). */
  volume(): number;
  /** Reactive: the last `preload()` pass finished (including partial failures). */
  ready(): boolean;
  /** Reactive: the platform reports that no sound can play. */
  unavailable(): boolean;
  /** Reactive: number of decoded palette sounds currently in memory. */
  loadedCount(): number;
  /** Reactive: the last load or play failure, or null after a clean start/dispose. */
  error(): ToneSoundError | null;
  /** Stops and frees every decoded sound; palette errors and loaded state reset. */
  dispose(): void;
}

export interface ToneSoundProviderProps {
  /** The app content; the provider itself adds no layout. */
  children?: JSX.Element | JSX.Element[];
  /** Reactive enable switch (default true). Omit to leave `toneSound.setEnabled` in charge. */
  enabled?: Live<boolean | undefined>;
  /** Reactive master volume 0–1 (default 1). Omit to leave `toneSound.setVolume` in charge. */
  volume?: Live<number | undefined>;
  /** Override any built-in palette tone with an asset path, URL or encoded bytes. */
  sounds?: ToneSoundOverrides;
  /** Load all six sounds on mount (default true); `false` loads lazily on first play. */
  preload?: boolean;
  /** A tone started playing. */
  onPlay?: (event: ToneSoundPlayEvent) => void;
  /** A load or play failed (also stored in `toneSound.error()`). */
  onError?: (error: ToneSoundError) => void;
  /** The preload pass completed (even if some or all sounds failed). */
  onReady?: () => void;
}

// --- in-memory palette synthesis -------------------------------------------

interface ToneSegment {
  from: number;
  to: number;
  ms: number;
  gain: number;
  decay: number;
}

const SOUND_SPECS: Record<ToneSoundName, readonly ToneSegment[]> = {
  click: [{ from: 1175, to: 1046, ms: 48, gain: 0.22, decay: 32 }],
  toggle: [{ from: 698, to: 932, ms: 58, gain: 0.2, decay: 26 }],
  open: [{ from: 523, to: 784, ms: 92, gain: 0.18, decay: 14 }],
  close: [{ from: 784, to: 523, ms: 92, gain: 0.18, decay: 16 }],
  success: [
    { from: 523, to: 523, ms: 70, gain: 0.2, decay: 14 },
    { from: 659, to: 659, ms: 70, gain: 0.2, decay: 14 },
    { from: 784, to: 784, ms: 150, gain: 0.22, decay: 9 },
  ],
  error: [
    { from: 233, to: 220, ms: 95, gain: 0.24, decay: 12 },
    { from: 0, to: 0, ms: 24, gain: 0, decay: 0 },
    { from: 196, to: 175, ms: 130, gain: 0.24, decay: 10 },
  ],
};

const SAMPLE_RATE = 22050;

function writeAscii(bytes: Uint8Array, offset: number, text: string) {
  for (let i = 0; i < text.length; i++) bytes[offset + i] = text.charCodeAt(i);
}

/** Synthesizes a short PCM16 mono WAV from sine-sweep segments. */
function synthesizeWav(segments: readonly ToneSegment[]): Uint8Array {
  const sampleCount = segments.reduce((sum, seg) => sum + Math.floor((SAMPLE_RATE * seg.ms) / 1000), 0);
  const bytes = new Uint8Array(44 + sampleCount * 2);
  const view = new DataView(bytes.buffer);
  writeAscii(bytes, 0, "RIFF");
  view.setUint32(4, 36 + sampleCount * 2, true);
  writeAscii(bytes, 8, "WAVE");
  writeAscii(bytes, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(bytes, 36, "data");
  view.setUint32(40, sampleCount * 2, true);
  let cursor = 0;
  for (const seg of segments) {
    const count = Math.floor((SAMPLE_RATE * seg.ms) / 1000);
    let phase = 0;
    for (let i = 0; i < count; i++, cursor++) {
      const t = i / SAMPLE_RATE;
      const progress = count <= 1 ? 0 : i / (count - 1);
      const frequency = seg.from + (seg.to - seg.from) * progress;
      phase += (2 * Math.PI * frequency) / SAMPLE_RATE;
      const attack = Math.min(1, i / (SAMPLE_RATE * 0.003));
      const value = seg.gain > 0 ? Math.sin(phase) * attack * Math.exp(-seg.decay * t) * seg.gain : 0;
      view.setInt16(44 + cursor * 2, Math.round(Math.max(-1, Math.min(1, value)) * 32767), true);
    }
  }
  return bytes;
}

const defaultSources = new Map<ToneSoundName, Uint8Array>();

function defaultSource(name: ToneSoundName): Uint8Array {
  let bytes = defaultSources.get(name);
  if (!bytes) {
    bytes = synthesizeWav(SOUND_SPECS[name]);
    defaultSources.set(name, bytes);
  }
  return bytes;
}

// --- shared controller state ------------------------------------------------

function isSoundName(name: unknown): name is ToneSoundName {
  return typeof name === "string" && (TONE_SOUND_NAMES as readonly string[]).includes(name);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function effectivePlay(options?: ToneSoundPlayOptions): { volume: number; rate: number } {
  const rawVolume = options?.volume === undefined || !Number.isFinite(options.volume) ? 1 : clamp(options.volume, 0, 1);
  const rawRate = options?.rate === undefined || !Number.isFinite(options.rate) ? 1 : clamp(options.rate, 0.5, 2);
  const master = volumeSignal();
  return { volume: Math.round(master * rawVolume * 1000) / 1000, rate: rawRate };
}

function toSoundError(cause: unknown, name?: ToneSoundName): ToneSoundError {
  const rec = (cause ?? {}) as { code?: unknown; message?: unknown };
  const code = typeof rec.code === "string" && rec.code.length > 0 ? rec.code : "unknown";
  const message =
    cause instanceof Error
      ? cause.message
      : typeof rec.message === "string" && rec.message.length > 0
        ? rec.message
        : String(cause);
  return name === undefined ? { code, message } : { name, code, message };
}

const enabledSignal = signal(true);
const volumeSignal = signal(1);
const readySignal = signal(false);
const unavailableSignal = signal(false);
const loadedCountSignal = signal(0);
const errorSignal = signal<ToneSoundError | null>(null);

const loaded = new Map<ToneSoundName, Sound>();
const loading = new Map<ToneSoundName, Promise<Sound | undefined>>();
const failed = new Set<ToneSoundName>();

let generation = 0;
let supported: boolean | undefined;
let preloading: Promise<void> | undefined;
let readyNotifiedGeneration = -1;
let sources: ToneSoundOverrides = {};
let hooks: {
  onPlay?: (event: ToneSoundPlayEvent) => void;
  onError?: (error: ToneSoundError) => void;
  onReady?: () => void;
} = {};

function reportError(error: ToneSoundError) {
  errorSignal.set(error);
  try {
    hooks.onError?.(error);
  } catch {
    // A listener must never break micro-sound feedback.
  }
}

function loadOne(name: ToneSoundName, gen = generation): Promise<Sound | undefined> {
  if (gen !== generation) return Promise.resolve(undefined);
  const existing = loaded.get(name);
  if (existing) return Promise.resolve(existing);
  if (failed.has(name)) return Promise.resolve(undefined);
  const pending = loading.get(name);
  if (pending) return pending;
  const source = sources[name] ?? defaultSource(name);
  let started: Promise<Sound>;
  try {
    started = Sound.load(source);
  } catch (cause) {
    failed.add(name);
    reportError(toSoundError(cause, name));
    return Promise.resolve(undefined);
  }
  const promise = started.then(
    (sound) => {
      loading.delete(name);
      if (gen !== generation) {
        try {
          sound.dispose();
        } catch {
          // Already freed with the old generation.
        }
        return undefined;
      }
      loaded.set(name, sound);
      loadedCountSignal.set(loaded.size);
      return sound;
    },
    (cause: unknown) => {
      loading.delete(name);
      if (gen === generation) {
        failed.add(name);
        reportError(toSoundError(cause, name));
      }
      return undefined;
    }
  );
  loading.set(name, promise);
  return promise;
}

function startPlayback(sound: Sound, name: ToneSoundName, volume: number, rate: number): boolean {
  try {
    sound.play({ volume, rate });
    try {
      hooks.onPlay?.({ name, volume, rate });
    } catch {
      // Listener errors do not undo the playback.
    }
    return true;
  } catch (cause) {
    reportError(toSoundError(cause, name));
    return false;
  }
}

function stopLoaded(name?: ToneSoundName) {
  if (name !== undefined) {
    const sound = loaded.get(name);
    if (!sound) return;
    try {
      sound.stop();
    } catch {
      // Freed sound: nothing to stop.
    }
    return;
  }
  for (const sound of loaded.values()) {
    try {
      sound.stop();
    } catch {
      // Freed sound: nothing to stop.
    }
  }
}

function setEnabled(next: boolean) {
  if (enabledSignal() === next) return;
  enabledSignal.set(next);
  if (!next) stopLoaded();
}

function setVolume(next: number) {
  if (!Number.isFinite(next)) return;
  const clamped = clamp(next, 0, 1);
  if (volumeSignal() !== clamped) volumeSignal.set(clamped);
}

async function preload(): Promise<void> {
  const gen = generation;
  if (preloading) return preloading;
  const run = (async () => {
    try {
      if (supported === undefined) supported = await Sound.available();
      if (gen !== generation) return;
      if (!supported) {
        unavailableSignal.set(true);
        readySignal.set(true);
        notifyReady(gen);
        return;
      }
      unavailableSignal.set(false);
      await Promise.all(TONE_SOUND_NAMES.map((name) => loadOne(name, gen)));
      if (gen !== generation) return;
      readySignal.set(true);
      notifyReady(gen);
    } catch (cause) {
      if (gen !== generation) return;
      reportError(toSoundError(cause));
      readySignal.set(true);
      notifyReady(gen);
    }
  })();
  preloading = run;
  void run.finally(() => {
    if (preloading === run) preloading = undefined;
  });
  return run;
}

function notifyReady(gen: number) {
  if (gen !== generation || readyNotifiedGeneration === gen) return;
  readyNotifiedGeneration = gen;
  try {
    hooks.onReady?.();
  } catch {
    // Listener errors do not affect the loaded palette.
  }
}

function disposeSounds() {
  generation++;
  for (const sound of loaded.values()) {
    try {
      sound.dispose();
    } catch {
      // Already freed.
    }
  }
  loaded.clear();
  loading.clear();
  failed.clear();
  loadedCountSignal.set(0);
  readySignal.set(false);
  unavailableSignal.set(false);
  errorSignal.set(null);
  preloading = undefined;
  supported = undefined;
  readyNotifiedGeneration = -1;
}

function resetController() {
  disposeSounds();
  enabledSignal.set(true);
  volumeSignal.set(1);
  sources = {};
  hooks = {};
}

/** Shared micro-sound controller configured by the mounted `ToneSoundProvider`. */
export const toneSound: ToneSoundController = {
  play(name, options) {
    if (!isSoundName(name) || !enabledSignal() || unavailableSignal()) return false;
    const initial = effectivePlay(options);
    if (initial.volume <= 0) return false;
    const sound = loaded.get(name);
    if (sound) return startPlayback(sound, name, initial.volume, initial.rate);
    if (failed.has(name)) return false;
    const gen = generation;
    void loadOne(name, gen).then((resolved) => {
      if (!resolved || gen !== generation || !enabledSignal()) return;
      const latest = effectivePlay(options);
      if (latest.volume <= 0) return;
      startPlayback(resolved, name, latest.volume, latest.rate);
    });
    return false;
  },
  stop(name) {
    if (name !== undefined && !isSoundName(name)) return;
    stopLoaded(name);
  },
  preload,
  setEnabled,
  enabled: () => enabledSignal(),
  setVolume,
  volume: () => volumeSignal(),
  ready: () => readySignal(),
  unavailable: () => unavailableSignal(),
  loadedCount: () => loadedCountSignal(),
  error: () => errorSignal(),
  dispose: disposeSounds,
};

/** Returns the shared controller; provider props and state stay reactive through it. */
export function useToneSound(): ToneSoundController {
  return toneSound;
}

// --- provider ---------------------------------------------------------------

const SoundProviderScope = context<null>(null);

/**
 * Mount once near the app root. Adds no layout; configures sources,
 * callbacks, enable/volume and preloading for `toneSound`, and disposes every
 * decoded sound on unmount.
 */
export function ToneSoundProvider(props: ToneSoundProviderProps) {
  effect(() => {
    const next = readLive(props.enabled);
    if (next !== undefined) setEnabled(next);
  });
  effect(() => {
    const next = readLive(props.volume);
    if (next !== undefined) setVolume(next);
  });
  effect(() => {
    sources = props.sounds ?? {};
    hooks = {
      onPlay: props.onPlay ? (event) => props.onPlay?.(event) : undefined,
      onError: props.onError ? (error) => props.onError?.(error) : undefined,
      onReady: props.onReady ? () => props.onReady?.() : undefined,
    };
    if (props.preload !== false) void preload();
  });
  cleanup(() => {
    resetController();
  });
  return <SoundProviderScope.Provider value={null}>{props.children}</SoundProviderScope.Provider>;
}

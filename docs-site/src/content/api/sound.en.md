---
title: Sound Provider
description: "ToneSoundProvider — Tone UI's micro-sound feedback layer on NSH Sound; six semantic tones (click/toggle/open/close/success/error) synthesized in memory as tiny WAVs with no binary assets, driven by the shared toneSound controller: preload, lazy-play queueing, mute, master/per-call volume and rate clamping, failure isolation and unmount disposal."
order: 35
group: core
---

# Sound Provider

`ToneSoundProvider` is a **headless** root provider built on NSH `Sound`: it
adds no layout node (a transparent context provider passes `children`
through) and configures the shared `toneSound` controller. Its six semantic
tones are synthesized at runtime as tiny **22.05 kHz / 16-bit / mono WAV**
bytes and decoded into memory through `Sound.load`, so the library ships no
binary audio assets and adds no looks or color literals.

- **Six palette tones** (`TONE_SOUND_NAMES`): `click` (48ms short high tick),
  `toggle` (58ms rising two-note chirp), `open` (92ms rising sweep), `close`
  (92ms falling sweep), `success` (290ms rising C5–E5–G5 arpeggio), `error`
  (249ms low double pulse with a 24ms gap). Each segment has a 3ms attack and
  exponential decay with 0.18–0.24 peak gain — restrained by design; all sit
  far below NSH `Sound` limits (5s / 8MB encoded / 16MB decoded / 64 sounds).
- **Shared `toneSound` controller**: `play(name, { volume?, rate? })`,
  `stop(name?)`, `preload()`, `setEnabled`/`enabled()`, `setVolume`/`volume()`,
  `ready()`, `unavailable()`, `loadedCount()`, `error()`, `dispose()`. The
  getters (`enabled`/`volume`/`ready`/`unavailable`/`loadedCount`/`error`) are
  reactive signal accessors, safe to read directly in TSX so UI updates live.
- **Preload and lazy load**: `preload` defaults to true — on mount the provider
  calls `Sound.available()` and loads all six tones in parallel. With
  `preload={false}`, the first `play(name)` starts decoding and plays once
  when ready using the options current at that moment (the synchronous return
  is false for "queued", true for "decoded and played now").
- **Volume and rate**: master volume defaults to 1; `setVolume` / the `volume`
  prop clamps 0–1 (non-finite values are ignored). Per-call `volume` defaults
  to 1, clamps 0–1 and multiplies the master (rounded to 3 decimals); `rate`
  defaults to 1 and clamps 0.5–2. A zero master or zero effective per-call
  volume skips `Sound.play`. `onPlay` receives the **effective** `{ name,
  volume, rate }`.
- **Failure and platform fallback**: when `Sound.available()` is false the
  provider marks `unavailable()`, loads and plays nothing, still flips
  `ready()` to true and fires `onReady` once. If one source fails to
  load/decode (e.g. invalid bytes with `code: "decode"`, network or permission
  errors), the error is stored in `error()` and passed to `onError`, the name
  is marked failed for this provider lifetime (no retry or repeated error
  spam), and the other tones keep working. Errors never escape into UI event
  handlers. `Sound.play` out-of-range inputs are clamped before the call, so
  no `RangeError` escapes.
- **Disposal**: unmounting the provider calls `Sound.dispose()` on every
  decoded tone (NSH records `unload`), resets loaded/error/ready state and
  restores `enabled` true / `volume` 1. `toneSound.dispose()` performs the
  same tone release while keeping the current enable/volume configuration, so
  a later `preload()` can retry previously failed sounds.

## Usage

```tsx
import { signal } from "nsh";
import { ToneButton, ToneSoundProvider, toneSound } from "nsh-tone";

const enabled = signal(true);
const volume = signal(0.7);

// Mount once at the app root (adds no layout)
<ToneSoundProvider
  enabled={enabled()}
  volume={volume()}
  onPlay={(e) => console.log(e.name, e.volume, e.rate)}
  onError={(e) => console.warn(e.name, e.code)}
  onReady={() => console.log("six tones loaded")}
/>

<ToneButton label="Save" onPress={() => toneSound.play("click")} />
<ToneButton label="Save changes" onPress={() => toneSound.play("success", { rate: 1.1 })} />
<ToneButton label="Mute" onPress={() => enabled.set(false)} />
```

Custom sources (asset path, `file:`/`data:`/`https:` URL or encoded bytes;
remote URLs also need a `network` grant in sandboxed apps):

```tsx
<ToneSoundProvider
  preload={false}
  sounds={{ success: "assets/custom-success.wav", click: new Uint8Array([...]) }}
/>
```

> Turning `enabled` off stops every decoded tone. Mount one root
> `ToneSoundProvider` per app/runtime (multiple instances share the controller;
> inner ones override sources and callbacks). Apps whose `nsh.json` declares
> `capabilities` need `"audio": true`; standalone apps without `capabilities`
> are unrestricted. Playback still follows OS mute/volume — a muted device is
> silence, not an error.

## Props (ToneSoundProvider)

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `JSX.Element \| JSX.Element[]` | — | App content; the provider renders no layout |
| `enabled` | `Live<boolean \| undefined>` | — | Reactive master switch; when provided calls `setEnabled` on change (omit to leave `toneSound.setEnabled` in charge) |
| `volume` | `Live<number \| undefined>` | — | Reactive master volume 0–1; when provided calls `setVolume` on change (omit to leave `toneSound.setVolume` in charge) |
| `sounds` | `Partial<Record<ToneSoundName, string \| Uint8Array>>` | — | Override built-in synthesized tones by name |
| `preload` | `boolean` | `true` | Load all six on mount; `false` loads lazily on first play |
| `onPlay` | `(event: ToneSoundPlayEvent) => void` | — | A tone started playing; event `{ name, volume, rate }` (effective values) |
| `onError` | `(error: ToneSoundError) => void` | — | Load or play failure; also stored in `toneSound.error()` |
| `onReady` | `() => void` | — | The preload pass completed (including total/partial failure or unavailable platform); at most once per provider generation |

## API (toneSound / useToneSound)

`useToneSound()` returns the same `toneSound` controller for reading reactive
state inside components.

| Member | Type | Notes |
|---|---|---|
| `play(name, options?)` | `(name: ToneSoundName, options?: ToneSoundPlayOptions) => boolean` | If decoded, plays immediately and returns true. If not loaded yet, starts loading, queues one play with the options current when decoding finishes (still enabled), and returns false. Returns false without playback when disabled, unavailable, failed, unknown name or effective volume is 0 |
| `stop(name?)` | `(name?: ToneSoundName) => void` | Stops one or all decoded tones (`Sound.stop`) |
| `preload()` | `() => Promise<void>` | Checks availability and loads every sound not loaded or failed yet; sets `ready()` and fires `onReady` |
| `setEnabled(v)` / `enabled()` | `(v: boolean) => void` / `() => boolean` | Master switch; disabling stops all loaded tones and silences playback |
| `setVolume(v)` / `volume()` | `(v: number) => void` / `() => number` | Master volume 0–1 (clamped; non-finite ignored) |
| `ready()` | `() => boolean` | Whether the latest `preload()` pass finished (including failures/unavailable) |
| `unavailable()` | `() => boolean` | Whether the platform reports no sound can play |
| `loadedCount()` | `() => number` | Decoded built-in tones currently in memory (0–6) |
| `error()` | `() => ToneSoundError \| null` | Last load/play error; null after a clean start/dispose |
| `dispose()` | `() => void` | Stops and frees all decoded tones, clears loaded/failed/error state and `ready` (keeps enable/volume/source config) |

`ToneSoundPlayOptions`: `volume?: number` (default 1, clamped 0–1), `rate?:
number` (default 1, clamped 0.5–2). `ToneSoundError`: `name?` (failed tone),
`code` (NSH code such as `ERR_ACCESS_DENIED`, `ERR_NSH_QUOTA_EXCEEDED`,
`ERR_FEATURE_UNAVAILABLE_ON_PLATFORM`, `"decode"`, `"network"`,
`"not-supported"`, or `"unknown"`), `message`. `ToneSoundSource = string |
Uint8Array`.

## State, synthesis and assets

| Part | Rule |
|---|---|
| Synthesis | 22.05 kHz mono PCM 16-bit WAV: 44-byte header + samples; under 4KB each |
| `click` | 48ms, 1175→1046 Hz, gain 0.22, decay 32 |
| `toggle` | 58ms, 698→932 Hz, gain 0.20, decay 26 |
| `open` | 92ms, 523→784 Hz, gain 0.18, decay 14 |
| `close` | 92ms, 784→523 Hz, gain 0.18, decay 16 |
| `success` | Three segments, 290ms: 523/659/784 Hz (70/70/150ms), gain 0.20/0.20/0.22 |
| `error` | 95ms 233→220 Hz + 24ms silence + 130ms 196→175 Hz, gain 0.24 |
| Decoded source | Built-in `Uint8Array` bytes (NSH records distinct `data:audio/wav;nsh-key=…` sources); `string` asset paths/URLs pass through to `Sound.load` |
| Color/style | Headless component — no styles or color literals; the gallery demo uses existing Tone components and tokens only |
| Quotas | The six tones total roughly 18KB, far under NSH's 8MB / 5s per-source and 64 sounds / 16MB decoded limits |

## Accessibility and audio policy

- The provider adds no accessibility nodes; `onPlay`/`onError` callbacks never
  block interaction. Keep every visual and screen-reader state — sound is an
  enhancement, never the only feedback.
- It is on by default with an independent switch: wire `enabled` to user
  preference (or provide a mute control) and turn it off when the page is
  hidden or the user wants fewer interruptions. Both `enabled` and `volume`
  accept reactive signals and apply live.
- Volumes are restrained and can reach 0 (zero skips `Sound.play`); audio
  never bypasses OS mute. Terminals where `Sound.available()` is false get
  silent fallback with no error or blocked UI.
- Custom remote sources need a `network` grant in sandboxed NSH apps; audio as
  a whole needs `"capabilities": {"audio": true}` (apps declaring no
  `capabilities` have full permissions).

## Audit and verification

- Component tests: `tests/components/sound.test.tsx` (3 NSH tests inspecting
  real `Sound` calls through `app.audio()`):
  - Preload + main flow (light, 800×640): mounted status `ready:true:loaded:6:...`,
    `onReady` fired once; six `load` calls with six distinct
    `data:audio/wav` sources and no `play`/error; pressing `click`/`toggle`/
    `open`/`close`/`success`/`error` issues six `play` calls at volume 1 /
    rate 1 whose sources match the loaded set, with `onPlay` recorded for each;
    per-call `{ volume: 0.5, rate: 1.5 }` → 0.5/1.5, `{ volume: 4, rate: 9 }` →
    1/2, `{ volume: 0.25, rate: 0.1 }` → 0.25/0.5; `{ volume: -1 }` and an
    unknown name return false with no audio calls; master volume 0.5 makes
    click → 0.5/1 and mid → 0.25/1.5; provider `volume=2` clamps reactively to
    1 and `-1` to 0 (master 0 makes play return false with no audio call);
    switching off stops all six decoded tones (six `stop` calls) and silences
    plays, re-enabling restores playback; `stop("click")` stops exactly the
    click source and `stop()` stops all six; unmounting emits six `unload`
    calls and resets status to `ready:false:loaded:0:...enabled:true:volume:1`.
  - Lazy loading (`entries/sound-lazy.tsx`, `preload={false}`): zero audio
    calls at mount; first `success` play returns false synchronously, then one
    `load` + one `play` (1/1); the second returns true with just one `play`;
    unloaded `toggle` with `{ volume: 0.4, rate: 1.25 }` returns false and
    plays once at 0.4/1.25 after decode, then returns true and reuses it;
    `click` loads lazily and plays; `onReady` never fires; unmount unloads the
    three decoded tones.
  - Failure isolation (`entries/sound-error.tsx`, `sounds={{ click: invalid
    bytes }}`): preload still ends with `ready:true`, `loaded:5`, one `onReady`,
    `unavailable:false`, and both `error()` and `onError` report
    `click:decode` with a non-empty message; no `play` calls; playing the
    failed click returns false without retrying or adding audio/errors; the
    remaining `success` plays normally at 1/1 while the error stays
    `click:decode`.
- Guards: the component adds no color literals or look file;
  `node --test tests/look-guard.test.ts` passes; `node scripts/tone.mjs audit`
  reports 0 violations for the new files (gallery demo uses ≥12pt type and
  tokens).
- Screenshots: `docs/screenshots/sound/light.png`, `dark.png` (760×240;
  `ToneSoundProvider` heading, six icon-labelled tone buttons, `Sound
  feedback` switch, `Master volume` slider, `Loaded 6 / 6 · Master 70% · On`
  and `Ready` status).
- Demo: `gallery/src/demos/sound.tsx` (standalone `Sound 微声效` card next to
  Carousel); gallery tests assert the section title, `Loaded 6 / 6 · Master
  70% · On`, Click → `Played: click`, Success → `Played: success`, and the
  switch going `Muted` then back to `On`; gallery screenshots remain 1100×3970
  (headless App layout 4340) because the card shares Carousel's row.

---
title: Audio Player
description: "ToneAudioPlayer — Tone UI's audio waveform player (bucket C: View/Text + NSH AudioPlayer + local Canvas glyphs + PanResponder): a `.tone-card` surface in sm (compact 32pt play row with elapsed time) or md (title/subtitle/time header with a 36pt row), circular primary/accent play button (bevel shadow, 0.95 press), waveform scrubber of pill bars (played ink/accent, unplayed faint on hover, playing-bar pulse), seek by press/drag and keyboard (5s/10s, Home/End, Space), playback-rate cycle (1×/1.25×/1.5×/2×), md mute toggle and an alert error line; streams `src` through NSH AudioPlayer or runs a deterministic 100ms preview clock, zh/en labels, RTL mirroring, light/dark tokens."
order: 101
group: core
---

# Audio Player

`ToneAudioPlayer` is Tone's audio waveform player for voice memos, podcasts
and TTS placeholders, composed on NSH from **View/Text + local Canvas glyphs +
`ToneIcon` (pause) + NSH `AudioPlayer` + `PanResponder`** (bucket C).

**Surface**: a `.tone-card` card — `tone-bg-card` fill, 1pt `tone-border`,
16pt continuous corners (`radius.lg`) and `shadowCard`. In `md` (default) it
pads 16pt with 12pt gaps; in `sm` it pads 12pt horizontally and 10pt
vertically with no gap. The root is a full-width column.

**Header** (`md` only, when `title` or `subtitle` is set): a baseline-aligned
row with the title/subtitle stack on the start and a tabular time readout on
the end, 12pt apart. Title: 14pt (`caption`) / 500 `tone-ink`, single-line
truncated. Subtitle: 13pt (`sm`) / 400 `tone-text-muted`, single-line
truncated. Time: `mm:ss / mm:ss` in 13pt muted tabular digits, non-shrinking.
Strings render as styled `Text`; JSX renders as-is inside a `min-width: 0`
wrapper.

**Transport row** (12pt gap, vertically centered):

- **Play button**: circular pill, 36pt (`md`) or 32pt (`sm`), primary fill
  (`tone-primary`) with `bevelPrimary` or accent fill (`tone-accent-solid`)
  with `bevelSolid`; hover `tone-primary-hover` / `tone-accent-solid-hover`,
  press scale 0.95 with `bevelPressed`, double focus ring. Glyphs are 15pt
  (`md`) or 13pt (`sm`) at 1.5pt absolute stroke: a local Canvas play
  triangle (nudged 0.5pt right) or the bundled `pause` icon, tinted
  `tone-text-on-primary` / `tone-text-on-accent`. Touch platforms widen it to
  44pt with hit slop. The accessible label swaps between "Play audio" /
  "Pause audio" (or "开始播放" / "暂停播放").
- **Waveform track**: a flexing row, 36pt (`md`) or 28pt (`sm`) tall, 4pt side
  padding, 6pt corners, 3pt (`md`) or 2pt (`sm`) bar gaps. Bars mirror the
  `peaks` array (32 amplitudes by default), each a flex-distributed pill
  (`min-width` 2pt / 1.5pt, height 100%) scaled by `scaleY(amplitude)`
  (`transform-origin: center`) where amplitude is clamped to `[0.16, 1]`.
  Played bars (bar center at or before progress) are `tone-ink` (or
  `tone-accent` for the accent tone); unplayed bars are `tone-border-strong`,
  turning `tone-text-faint` while the pointer is over the track. The bar under
  the playhead gets +0.14 amplitude (capped at 1) while playing in full
  motion; reduced/instant motion drops the boost. Bars are hidden from
  assistive technologies.
- **Compact time** (`sm` only): elapsed `mm:ss` in 12pt muted tabular digits
  after the track.
- **Controls cluster** (4pt gap, non-shrinking):
  - **Playback rate** (when `playbackRates` has more than one entry): a 28pt
    tall, 44pt-min-width button with 6pt corners showing `<rate>×` in 12pt/500
    `tone-text-secondary` (turning `tone-ink` on hover over `tone-bg-hover`,
    press scale 0.98, focus ring). Each press cycles to the next rate, wrapping
    around. Label: "Cycle playback speed" / "切换播放倍速".
  - **Mute** (`md` only, `showMute` default true): a 28×28pt button with 6pt
    corners and a 15pt local volume glyph (speaker cone plus two waves, or a
    cross when muted) tinted `tone-text-muted` and turning `tone-ink` on hover
    over `tone-bg-hover` (press scale 0.95, focus ring). Label: "Mute" /
    "Unmute" ("静音" / "取消静音").

**Errors**: when playback or loading fails, a `role="alert"` line appears
6pt below the row in 13pt `tone-danger-ink` reading "Audio playback failed.
Please try again." / "音频加载或播放失败，请稍后重试".

```tsx
import { signal } from "nsh";
import { ToneAudioPlayer } from "nsh-tone";

function MemoPlayer() {
  const playing = signal(false);
  return (
    <ToneAudioPlayer
      title="Voice memo"
      subtitle="Recorded yesterday"
      duration={94}
      onPlayChange={playing.set}
      onSeek={(seconds) => console.log("seek", seconds)}
    />
  );
}
```

## API — ToneAudioPlayer

`ToneAudioPlayer` (default export; alias `AudioPlayer`, props type
`ToneAudioPlayerProps` / `AudioPlayerProps`; size type `ToneAudioPlayerSize` /
`AudioPlayerSize`, tone type `ToneAudioPlayerTone` / `AudioPlayerTone`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | `string \| (() => string \| undefined)` | — | Audio source URL/path; when omitted a deterministic preview clock runs |
| `title` | `string \| JSX.Element` | — | Track title in `md` mode |
| `subtitle` | `string \| JSX.Element` | — | Secondary metadata in `md` mode |
| `duration` | `number` | `94` | Duration in seconds when `src` is omitted or before metadata loads |
| `peaks` | `readonly number[]` | 32 bars | Normalized waveform amplitudes in `[0.12, 1]` |
| `playbackRates` | `readonly number[]` | `[1, 1.25, 1.5, 2]` | Rates cycled by the speed button; ≤1 entry hides the button |
| `size` | `"sm" \| "md"` | `"md"` | Compact inline pill row or full card |
| `tone` | `"primary" \| "accent"` | `"primary"` | Play button and played-bar tint |
| `showMute` | `boolean` | `true` | Show the mute toggle in `md` |
| `locale` | `string` | NSH `locale()` | Label locale; any `zh*` reads Chinese |
| `rtl` | `boolean` | `false` | Mirrors transport order, seek mapping and keyboard arrows (NSH addition) |
| `onPlayChange` | `(playing: boolean) => void` | — | Play state changed (press, preview end, stream end, error) |
| `onSeek` | `(seconds: number) => void` | — | Seek requested by press, drag or keyboard |
| `onAudioError` | `(error: unknown) => void` | — | Playback/loading/construction failure |
| `accessibilityLabel` | `string \| null` | — | Accessible label on the root (NSH addition) |
| `class` / `className` | `string` | — | Extra class on the root card |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | Merged into the root card style (NSH addition) |
| `testID` | `string` | — | Root test ID; suffixes listed below |

`duration`, `peaks`, `playbackRates`, `size`, `tone`, `showMute`, `locale`,
`rtl`, `src` and `style` accept a value or a reactive getter (`Live<T>`).

Test ID suffixes: `-header`, `-title`, `-subtitle`, `-time`, `-row`, `-play`,
`-play-glyph`, `-track`, `-bar-${index}`, `-current-time`, `-controls`,
`-rate`, `-rate-label`, `-mute`, `-mute-glyph`, `-error`.

## Look exports (`looks/audio-player.ts`)

- **Types**: `ToneAudioPlayerSize` (`"sm" \| "md"`), `ToneAudioPlayerTone`
  (`"primary" \| "accent"`), `AudioPlayerCopy` (play/pause/progress/speed/
  mute/unmute labels and error message), `AudioPlayerLookOptions { size?,
  tone?, rtl?, style? }`, `AudioPlayerBarStyleState { played, hovered,
  scale }`.
- **Constants**: `AUDIO_PLAYER_DEFAULT_PEAKS` (32 bars, 0.28…0.32),
  `AUDIO_PLAYER_DEFAULT_DURATION = 94`,
  `AUDIO_PLAYER_DEFAULT_PLAYBACK_RATES = [1, 1.25, 1.5, 2]`,
  `AUDIO_PLAYER_TICK_MS = 100`, `AUDIO_PLAYER_AMP_MIN = 0.16`,
  `AUDIO_PLAYER_AMP_MAX = 1`, `AUDIO_PLAYER_PULSE_BOOST = 0.14`,
  `AUDIO_PLAYER_TIME_STEP_SECONDS = 5`,
  `AUDIO_PLAYER_TIME_STEP_LARGE_SECONDS = 10`,
  `AUDIO_PLAYER_MIN_RATE = 0.5`, `AUDIO_PLAYER_MAX_RATE = 2`,
  `AUDIO_PLAYER_PLAY_SIZE { sm: 32, md: 36 }`,
  `AUDIO_PLAYER_GLYPH_SIZE { sm: 13, md: 15 }`,
  `AUDIO_PLAYER_TRACK_HEIGHT { sm: 28, md: 36 }`,
  `AUDIO_PLAYER_TRACK_GAP { sm: 2, md: 3 }`,
  `AUDIO_PLAYER_BAR_MIN_WIDTH { sm: 1.5, md: 2 }`,
  `AUDIO_PLAYER_BUTTON_SIZE = 28`,
  `AUDIO_PLAYER_RATE_MIN_WIDTH = 44`,
  `AUDIO_PLAYER_MUTE_GLYPH_SIZE = 15`.
- **Pure functions**:
  - `formatAudioTime(seconds)` — `mm:ss` with floor; non-positive or
    non-finite → `00:00`.
  - `resolveAudioPlayerCopy(locale?)` — zh/en labels and error message (any
    `zh*` locale reads Chinese).
  - `resolveAudioPlayerSize(size?)` — `"sm"` or `"md"` fallback.
  - `resolveAudioPlayerTone(tone?)` — `"accent"` or `"primary"` fallback.
  - `resolveAudioPlayerDuration(duration?)` — finite positive value or `94`.
  - `resolveAudioPlayerPeaks(peaks?)` — non-empty array else the defaults.
  - `resolveAudioPlayerRates(rates?)` — the array as given (may be empty to
    hide the rate button) else the defaults.
  - `resolveAudioPlayerRate(rates, index)` — wraps modulo (negative-safe),
    falling back to `1` for empty/invalid entries.
  - `resolveAudioPlayerProgress(currentTime, duration)` — clamped `[0, 1]`.
  - `clampAudioPlayerPeak(amplitude)` — clamped `[0.16, 1]`.
  - `audioPlayerBarScale(amplitude, isCurrent, playing, reducedMotion)` —
    clamped amplitude plus `0.14` (capped at 1) only for the current bar while
    playing with full motion.
  - `clampAudioPlayerRate(rate)` — clamps to `[0.5, 2]`, non-finite → 1.
  - `resolveAudioPlayerSeekFraction(positionX, trackWidth, rtl?)` — `[0, 1]`
    fraction (mirrored in RTL), `null` for non-positive/non-finite widths.
- **`audioPlayerLook(options)`** exposes getters/methods: `size`, `tone`,
  `isRtl`, `reducedMotion`, `rootStyle`, `headerStyle`, `headerMainStyle`,
  `titleStyle`, `titleWrapStyle`, `subtitleStyle`, `subtitleWrapStyle`,
  `headerTimeStyle`, `rowStyle`, `playButtonStyle`,
  `playButtonHoverStyle`, `playButtonActiveStyle`,
  `playButtonFocusVisibleStyle`, `playGlyphSize`, `playGlyphTint`,
  `playHitSlop`, `trackStyle`, `trackFocusVisibleStyle`,
  `barStyle(state)`, `smTimeStyle`, `controlsStyle`, `rateButtonStyle`,
  `rateButtonHoverStyle`, `rateButtonActiveStyle`,
  `rateButtonFocusVisibleStyle`, `rateLabelStyle(hovered)`, `rateHitSlop`,
  `muteButtonStyle`, `muteButtonHoverStyle`, `muteButtonActiveStyle`,
  `muteButtonFocusVisibleStyle`, `muteGlyphSize`, `muteGlyphTint(hovered)`,
  `muteHitSlop` and `errorStyle`.

## Behavior and accessibility

- **Play button**: `role="button"`, accessible label "Play audio" / "Pause
  audio" (localized). Pressing toggles playback and calls `onPlayChange`.
- **Track**: `role="adjustable"`, focusable, named "Audio progress" (or
  "音频进度"), with `accessibilityValue` `{ min: 0, max: round(duration), now:
  round(currentTime), text: "mm:ss / mm:ss" }`.
- **Keyboard** (on the focused track): Right/Left seek ±5s, Shift+Right/Left
  ±10s, Home → 0, End → duration, Space toggles playback. In RTL Left/Right
  trade places. Keyboard-origin activations (`clickCount === 0`) never seek
  through the track's press handler; IME composition is ignored.
- **Pointer**: a press seeks to the pressed fraction (RTL mirrored). Dragging
  activates a horizontal pan after 4pt (failing vertically after 16pt so
  scrolls pass), seeks continuously on grant/move and ends on release or
  termination; progress events do not overwrite the position while dragging.
- **Preview clock** (no `src`): while playing, a 100ms interval advances
  `currentTime` by `0.1 × rate`; reaching the duration stops playback, resets
  `currentTime` to 0 and calls `onPlayChange(false)`. Cleaned up on pause,
  unmount, rate/source/duration change.
- **Streaming** (`src`): an NSH `AudioPlayer` is created for the source with
  the current rate (clamped to 0.5–2) and volume (0 when muted); its `open`
  command is recorded at creation. Pressing play calls `play()` and, once it
  resolves, `resume` plays and the UI switches to Pause audio. Rate changes
  set `rate` (`set` command) and mute toggles `volume` 0/1 (`set` command)
  only when they differ. Pause calls `pause()`; seeking calls `seek(seconds)`;
  `load`/`progress` update duration/time; `end` stops playback and calls
  `onPlayChange(false)`; `error` or a rejected `play()` stops, calls
  `onPlayChange(false)` and `onAudioError(error)` once per attempt and shows
  the alert line. Changing `src` disposes the previous player (`close`).
  Unmounting disposes the player and clears timers.
- **Errors**: `role="alert"` text; also triggered when constructing the NSH
  player throws (for example `ERR_ACCESS_DENIED` when the app's capabilities
  do not grant audio). Pressing play retries construction and reports again.
- **Dragging**: pointer and pan handlers, `userSelect: none`, `cursor:
  pointer`; hover styles use mouse enter/leave (NSH has no CSS group hover).
- **RTL**: `rtl` sets `direction: "rtl"`; the play button moves to the right,
  controls to the left; picks, drag and Left/Right keys mirror.
- **Reduced motion**: the playing-bar pulse boost is disabled.
- **Light/dark tokens**: card `#ffffffff` → `#171719ff`; border `#e8e8ebff` →
  `#262629ff`; title `#09090bff` → `#fafafaff`; subtitle/time `#505056ff` →
  `#b4b4baff`; play `#09090bff` → `#fafafaff`; rate text `#323236ff` →
  `#d4d4d8ff`; unplayed bars `#d4d4d8ff` → `#3f3f44ff`; hover bar
  `#64646bff`; hover fill `rgba(9,9,11,0.04)`; error `tone-danger-ink`
  (`#bf2328` → `#ff9592`).

## Measurements (1000×900 desktop pointer viewport, fixture column widths 420 / 360 / 320)

- **md card** (420×126 at x20 y61): header 386×44 (title 281×22 at y78,
  subtitle at y100, time 93×21 at x330 y79); row 386×36 at y134; play
  36×36 with 15pt glyph at x48 y144; track 250×36 at x85 y134 with 32 bars
  (5×36, first at x89, last at x326); controls 76×28 at x347 y138 (rate
  44×28, label 14×19, mute 28×28 with 15pt glyph at x402 y144). Light: card
  `#ffffffff`, corners 16, 1pt `#e8e8ebff`, two shadow layers
  (`#09090b09`, `#09090b06`); title 14/500 lh 22.68 `#09090bff`; subtitle
  13/400 lh 21.06 `#505056ff`; play `#09090bff`, pill, bevel `#09090b17`;
  bars `#d4d4d8ff` pill; track corners 6; rate label 12/500 lh 19.44
  `#323236ff`.
- **sm row** (320×54 at x460 y61, no header/mute): row 294×32 at y72; play
  32×32 with 13pt glyph; track 149×28 with bars 34×28; elapsed time 33×20 at
  x678; rate 44×28 at x723. **Plain single-rate card** (360×104): no rate,
  no mute, empty controls omitted. **Custom JSX slots**: title/subtitle
  wrappers 221pt wide; a single bar fills the track's 182pt inner width.
- **RTL** (360 card): play at x767, track 190×36 at x565, controls 76pt at
  x477.
- **Preview**: keyboard Right at 0 → seek 5s ("00:05 / 01:00"), Shift+Right →
  15s, Left → 10s, Shift+Left → 0; End → 60s, Home → 0; Space toggles
  `md:true` / `md:false` without seeking. Press at track center → 30s with
  bars 0–15 played (`#09090bff`) and bar 16 unplayed. Dragging +60pt scrubs to
  44.4s. Hovering the track turns unplayed bars `#64646bff`; rate label ink;
  mute button `rgba(9,9,11,0.04)`. Rate cycles 1× → 1.25× → 1.5× → 2× → 1×;
  mute toggles Mute/Unmute. Manual clock: 1.5s from ~0.24s reads "00:01 /
  01:00" and plays bar 0; sm at 2× reads "00:03" after 1.5s and resets to
  "00:00" with `sm:false` once 30s is reached; RTL press at x=10/190 →
  37.9s of 40 ("00:37 / 00:40").
- **Streaming** (`https://example.com/memo.mp3`): `app.audio()` records
  `open` (volume 1, rate 1) on creation, `resume` on play, `set` after rate
  1.25× (volume 1, rate 1.25), `set` after mute (volume 0, rate 1.25),
  `pause`, one `seek` at position 30 for a center press, another `resume`,
  then `end` leaves the label "Play audio", logs `src:false` and shows
  "01:00 / 01:00".
- **Capability denied** (`tests/audio-error-check`, `capabilities: {}`):
  constructing the player throws `ERR_ACCESS_DENIED`; `onAudioError` receives
  it, `onPlayChange(false)` fires, the alert line reads "Audio playback
  failed. Please try again." and pressing play retries (second error logged,
  still no player playing).
- **Dark**: card `#171719ff` with `#262629ff` border and one shadow layer
  `#00000052`; title `#fafafaff`; subtitle/time `#b4b4baff`; play
  `#fafafaff` with bevel `#00000057`; bars `#3f3f44ff`; sm card and play
  match; rate label `#d4d4d8ff`.

## Differences from Tone

- **No HTMLAudioElement / React refs**: Tone owns an `<audio>` element and
  forwards a DOM ref; NSH uses `AudioPlayer` from `nsh` (created per `src`)
  and exposes no ref, DOM rest props or `data-tone-*` attributes. Platform
  rate support is NSH's 0.5–2, so rates outside that range are displayed but
  clamped for playback. The fake headless backend plays any source for 60
  seconds; a denied `audio` capability fails at construction instead of
  raising an element error later.
- **Local glyphs**: bundled icons lack play/volume, so play (triangle, nudged
  0.5pt) and volume/mute (cone + waves/cross) are drawn in local Canvas
  components at 1.5pt absolute stroke; pause reuses the bundled `pause`
  icon. Lucide's exact path data may differ by a fraction of a point.
- **Errors**: a synchronous constructor failure is caught and reported
  through `onPlayChange(false)` + `onAudioError(error)` at mount; pressing
  play retries construction. Element `onError` now maps to NSH `error` events
  and rejected `play()` promises, deduplicated per attempt.
- **Props / exports**: keeps Tone's props and adds `rtl`,
  `accessibilityLabel`, `class`, `style`, `testID` and reactive (`Live`)
  values for source, duration, peaks, rates, size, tone, mute, locale, RTL
  and style. `AudioPlayer`, `AudioPlayerProps`, `AudioPlayerSize` and
  `AudioPlayerTone` are aliased exports.
- **Locale**: Tone checks only `zh`/`zh-tw`; NSH treats any `zh*` locale as
  Chinese (`isChineseLocale`).
- **Styling**: Tone relies on Tailwind classes, group hover, CSS transitions
  and `translate-x-[0.5px]`; NSH resolves token styles in `audioPlayerLook`,
  tracks hover with `onMouseEnter`/`onMouseLeave`, and drops the playing-bar
  pulse boost under reduced/instant motion. Keyboard-origin presses on the
  track (`clickCount === 0`) are ignored so Space toggles playback without
  seeking. `progress` events also adopt a positive `duration` (useful when
  seeking before load), and `currentTime` resets to 0 when the preview clock
  reaches the end. The `src` player is created eagerly (recording `open`) so
  a capability/URL failure surfaces immediately instead of on first play.

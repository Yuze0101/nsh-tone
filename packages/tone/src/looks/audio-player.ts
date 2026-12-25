/**
 * Audio player look: Tone's `ToneAudioPlayer` (`.tone-card` surface) in two
 * sizes — compact `sm` pill row and full `md` card with a title/subtitle/
 * elapsed-time header — a circular play button (primary ink + bevel-primary
 * or accent solid + bevel-solid, 32/36pt with 0.95 press scale), a waveform
 * scrubber of pill bars (clamped amplitudes, played bars ink/accent, unplayed
 * `tone-border-strong` turning `faint` on hover, the active bar boosted while
 * playing in full motion), an optional tabular elapsed time in `sm`, a
 * playback-rate cycle button (`1×`… / 44pt min width, 12pt/500 secondary
 * turning ink on hover) and an optional mute toggle (15pt volume glyph with
 * hover tint); errors render a 13pt `tone-danger-ink` alert line.
 *
 * Pure helpers cover time formatting (`mm:ss`), localized copy (any `zh`
 * locale), amplitude clamping, bar pulse scale, seek-fraction mapping (RTL
 * mirrored) and safe rate clamping for NSH `AudioPlayer` (0.5–2).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS } from "../motion";
import {
  focusRing,
  hitSlopFor,
  pressTransition,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { isChineseLocale } from "./mobile-search-bar";

export type ToneAudioPlayerSize = "sm" | "md";
export type ToneAudioPlayerTone = "primary" | "accent";

/** Localized labels and error copy for the player. */
export interface AudioPlayerCopy {
  playLabel: string;
  pauseLabel: string;
  progressLabel: string;
  speedLabel: string;
  muteLabel: string;
  unmuteLabel: string;
  errorMessage: string;
}

/** Tone's normalized default waveform: 32 bars in `[0.28, 0.95]`. */
export const AUDIO_PLAYER_DEFAULT_PEAKS: readonly number[] = [
  0.28, 0.44, 0.62, 0.38, 0.76, 0.92, 0.58, 0.46, 0.84, 0.7, 0.52, 0.95, 0.78, 0.42, 0.64, 0.88,
  0.54, 0.36, 0.74, 0.9, 0.66, 0.48, 0.82, 0.6, 0.38, 0.72, 0.86, 0.5, 0.4, 0.68, 0.56, 0.32,
];

/** Fallback duration in seconds when `duration` is omitted or invalid. */
export const AUDIO_PLAYER_DEFAULT_DURATION = 94;

/** Playback rates cycled by the speed button. */
export const AUDIO_PLAYER_DEFAULT_PLAYBACK_RATES: readonly number[] = [1, 1.25, 1.5, 2];

/** Preview clock tick in milliseconds (deterministic timer when no `src`). */
export const AUDIO_PLAYER_TICK_MS = 100;

/** Lowest rendered amplitude (Tone clamps peaks to `[0.16, 1]`). */
export const AUDIO_PLAYER_AMP_MIN = 0.16;
/** Highest rendered amplitude. */
export const AUDIO_PLAYER_AMP_MAX = 1;
/** Extra amplitude added to the current bar while playing in full motion. */
export const AUDIO_PLAYER_PULSE_BOOST = 0.14;

/** Keyboard seek step in seconds (Shift multiplies by ten to 10s). */
export const AUDIO_PLAYER_TIME_STEP_SECONDS = 5;
/** Keyboard seek step with Shift held, in seconds. */
export const AUDIO_PLAYER_TIME_STEP_LARGE_SECONDS = 10;

/** NSH `AudioPlayer` accepts playback rates between 0.5 and 2. */
export const AUDIO_PLAYER_MIN_RATE = 0.5;
export const AUDIO_PLAYER_MAX_RATE = 2;

export const AUDIO_PLAYER_PLAY_SIZE = { sm: 32, md: 36 } as const;
export const AUDIO_PLAYER_GLYPH_SIZE = { sm: 13, md: 15 } as const;
export const AUDIO_PLAYER_TRACK_HEIGHT = { sm: 28, md: 36 } as const;
export const AUDIO_PLAYER_TRACK_GAP = { sm: 2, md: 3 } as const;
export const AUDIO_PLAYER_BAR_MIN_WIDTH = { sm: 1.5, md: 2 } as const;
export const AUDIO_PLAYER_BUTTON_SIZE = 28;
export const AUDIO_PLAYER_RATE_MIN_WIDTH = 44;
export const AUDIO_PLAYER_MUTE_GLYPH_SIZE = 15;

/** `mm:ss` time: non-finite or non-positive values read `00:00`; seconds floor. */
export function formatAudioTime(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/** Localized labels: any `zh*` locale reads Chinese, everything else English. */
export function resolveAudioPlayerCopy(locale?: string): AudioPlayerCopy {
  const zh = isChineseLocale(locale);
  return {
    playLabel: zh ? "开始播放" : "Play audio",
    pauseLabel: zh ? "暂停播放" : "Pause audio",
    progressLabel: zh ? "音频进度" : "Audio progress",
    speedLabel: zh ? "切换播放倍速" : "Cycle playback speed",
    muteLabel: zh ? "静音" : "Mute",
    unmuteLabel: zh ? "取消静音" : "Unmute",
    errorMessage: zh ? "音频加载或播放失败，请稍后重试" : "Audio playback failed. Please try again.",
  };
}

/** Size: only `"sm"` is compact; anything else is `"md"`. */
export function resolveAudioPlayerSize(size?: string): ToneAudioPlayerSize {
  return size === "sm" ? "sm" : "md";
}

/** Tone: only `"accent"` tints accent; anything else is `"primary"`. */
export function resolveAudioPlayerTone(tone?: string): ToneAudioPlayerTone {
  return tone === "accent" ? "accent" : "primary";
}

/** Fallback duration: finite positive number, else 94 seconds. */
export function resolveAudioPlayerDuration(duration?: number): number {
  return typeof duration === "number" && Number.isFinite(duration) && duration > 0
    ? duration
    : AUDIO_PLAYER_DEFAULT_DURATION;
}

/** Waveform amplitudes: non-empty array, else the 32-bar default. */
export function resolveAudioPlayerPeaks(peaks?: readonly number[]): readonly number[] {
  return Array.isArray(peaks) && peaks.length > 0 ? peaks : AUDIO_PLAYER_DEFAULT_PEAKS;
}

/** Playback rates: the given array when provided (may be empty → no cycle), else the defaults. */
export function resolveAudioPlayerRates(rates?: readonly number[]): readonly number[] {
  return Array.isArray(rates) ? rates : AUDIO_PLAYER_DEFAULT_PLAYBACK_RATES;
}

/** Rate at `index` (wrapped modulo, negative-safe); invalid/thin entries fall back to 1. */
export function resolveAudioPlayerRate(rates: readonly number[], index: number): number {
  if (rates.length === 0) return 1;
  const i = ((Math.trunc(index) % rates.length) + rates.length) % rates.length;
  const rate = rates[i];
  return typeof rate === "number" && Number.isFinite(rate) && rate > 0 ? rate : 1;
}

/** Playback progress in `[0, 1]`. */
export function resolveAudioPlayerProgress(currentTime: number, duration: number): number {
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 1;
  const safeTime = Number.isFinite(currentTime) ? currentTime : 0;
  return Math.min(1, Math.max(0, safeTime / safeDuration));
}

/** One bar's amplitude clamped for display to `[0.16, 1]` (non-finite → 0.16). */
export function clampAudioPlayerPeak(amplitude: number): number {
  const value = Number.isFinite(amplitude) ? amplitude : AUDIO_PLAYER_AMP_MIN;
  return Math.min(AUDIO_PLAYER_AMP_MAX, Math.max(AUDIO_PLAYER_AMP_MIN, value));
}

/** Bar vertical scale: clamped amplitude, boosted by 0.14 for the current bar while playing (full motion only). */
export function audioPlayerBarScale(
  amplitude: number,
  isCurrent: boolean,
  playing: boolean,
  reducedMotion: boolean,
): number {
  const clamped = clampAudioPlayerPeak(amplitude);
  if (!isCurrent || !playing || reducedMotion) return clamped;
  return Math.min(AUDIO_PLAYER_AMP_MAX, clamped + AUDIO_PLAYER_PULSE_BOOST);
}

/** Clamp a playback rate into NSH `AudioPlayer`'s 0.5–2 range (non-finite → 1). */
export function clampAudioPlayerRate(rate: number): number {
  if (!Number.isFinite(rate)) return 1;
  return Math.min(AUDIO_PLAYER_MAX_RATE, Math.max(AUDIO_PLAYER_MIN_RATE, rate));
}

/**
 * Map a pointer's x inside the track to a `[0, 1]` seek fraction (mirrored in
 * RTL); `null` when the track has no width or x is non-finite.
 */
export function resolveAudioPlayerSeekFraction(
  positionX: number,
  trackWidth: number,
  rtl?: boolean,
): number | null {
  if (!(trackWidth > 0) || !Number.isFinite(positionX) || !Number.isFinite(trackWidth)) return null;
  const raw = Math.min(1, Math.max(0, positionX / trackWidth));
  return rtl ? 1 - raw : raw;
}

export interface AudioPlayerLookOptions {
  size?: Live<ToneAudioPlayerSize | undefined>;
  tone?: Live<ToneAudioPlayerTone | undefined>;
  rtl?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Which glyph a bar of the waveform renders. */
export interface AudioPlayerBarStyleState {
  played: boolean;
  hovered: boolean;
  scale: number;
}

export function audioPlayerLook(options: AudioPlayerLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const size = () => resolveAudioPlayerSize(read(options.size));
  const tone = () => resolveAudioPlayerTone(read(options.tone));
  const rtl = () => !!read(options.rtl);
  const small = () => size() === "sm";

  return {
    get size(): ToneAudioPlayerSize {
      return size();
    },
    get tone(): ToneAudioPlayerTone {
      return tone();
    },
    get isRtl(): boolean {
      return rtl();
    },
    /** Reduced/instant motion is active (drops the playing-bar pulse boost). */
    get reducedMotion(): boolean {
      return axis.motion.state().reduced;
    },
    /** `.tone-card` surface: card fill, 1pt border, 16pt continuous corners, shadowCard, size padding; md gap 12. */
    get rootStyle(): ViewStyle {
      const metrics = m();
      const isSmall = small();
      return {
        width: "100%",
        minWidth: 0,
        flexDirection: "column",
        gap: isSmall ? 0 : 12,
        paddingHorizontal: isSmall ? 12 : 16,
        paddingVertical: isSmall ? 10 : 16,
        borderRadius: metrics.radii.lg,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-card"),
        boxShadow: toneFinishes().elevation.shadowCard,
        direction: rtl() ? "rtl" : "ltr",
        ...(read(options.style) ?? {}),
      } as ViewStyle;
    },
    /** Header row (md only): title/subtitle on the start, elapsed/total time on the end, baseline aligned. */
    get headerStyle(): ViewStyle {
      return {
        width: "100%",
        minWidth: 0,
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: 12,
      } as ViewStyle;
    },
    /** Header title + subtitle stack. */
    get headerMainStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, flexDirection: "column" };
    },
    /** Title: caption 14pt / 500 ink, single-line truncated. */
    get titleStyle(): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.caption,
        fontWeight: 500,
        lineHeight: metrics.text.caption * metrics.leadingBody,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
      } as TextStyle;
    },
    /** Wrapper for a custom JSX title (no truncation of unknown content). */
    get titleWrapStyle(): ViewStyle {
      return { minWidth: 0 } as ViewStyle;
    },
    /** Subtitle: 13pt / 400 muted, single-line truncated. */
    get subtitleStyle(): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.sm,
        fontWeight: 400,
        lineHeight: metrics.text.sm * metrics.leadingBody,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
      } as TextStyle;
    },
    /** Wrapper for a custom JSX subtitle. */
    get subtitleWrapStyle(): ViewStyle {
      return { minWidth: 0 } as ViewStyle;
    },
    /** Header time readout: 13pt muted tabular, non-shrinking. */
    get headerTimeStyle(): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.sm,
        lineHeight: metrics.text.sm * metrics.leadingBody,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        flexShrink: 0,
      } as TextStyle;
    },
    /** Transport row: play button, flexing waveform track, sm time, rate/mute cluster. */
    get rowStyle(): ViewStyle {
      return {
        width: "100%",
        minWidth: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
      } as ViewStyle;
    },
    /** Circular play button: 32/36pt pill, primary ink or accent solid with bevel, press transition. */
    get playButtonStyle(): ViewStyle {
      const dimension = AUDIO_PLAYER_PLAY_SIZE[size()];
      const accent = tone() === "accent";
      return {
        width: dimension,
        height: dimension,
        borderRadius: 9999,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: toneColor(accent ? "tone-accent-solid" : "tone-primary"),
        boxShadow: toneFinishes().elevation[accent ? "bevelSolid" : "bevelPrimary"],
        ...pressTransition(axis),
      } as ViewStyle;
    },
    get playButtonHoverStyle(): ViewStyle {
      return {
        backgroundColor: toneColor(
          tone() === "accent" ? "tone-accent-solid-hover" : "tone-primary-hover",
        ),
      } as ViewStyle;
    },
    get playButtonActiveStyle(): ViewStyle {
      return { scale: 0.95, boxShadow: toneFinishes().elevation.bevelPressed } as ViewStyle;
    },
    get playButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() } as ViewStyle;
    },
    /** Play/pause glyph size in points (13 sm / 15 md). */
    get playGlyphSize(): number {
      return AUDIO_PLAYER_GLYPH_SIZE[size()];
    },
    /** Play/pause glyph tint: on-primary / on-accent. */
    get playGlyphTint(): string {
      return toneColor(tone() === "accent" ? "tone-ink-on-accent" : "tone-ink-on-primary");
    },
    /** Touch slop widening the play button to 44pt (none with a pointer). */
    get playHitSlop(): number | undefined {
      return hitSlopFor(AUDIO_PLAYER_PLAY_SIZE[size()], axis);
    },
    /** Waveform scrubber track: flexing 28/36pt row, 2/3pt bar gap, 4pt side padding, 6pt corners. */
    get trackStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: 0,
        height: AUDIO_PLAYER_TRACK_HEIGHT[size()],
        flexDirection: "row",
        alignItems: "center",
        gap: AUDIO_PLAYER_TRACK_GAP[size()],
        paddingHorizontal: 4,
        borderRadius: m().radii.sm,
        borderCurve: "continuous",
        overflow: "hidden",
        userSelect: "none",
        cursor: "pointer",
      } as ViewStyle;
    },
    get trackFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() } as ViewStyle;
    },
    /** One waveform bar: pill, flex-distributed, scaleY(amplitude), played ink/accent else border-strong → faint on hover. */
    barStyle(state: AudioPlayerBarStyleState): ViewStyle {
      const playedColor = toneColor(tone() === "accent" ? "tone-accent" : "tone-ink");
      const unplayedColor = toneColor(state.hovered ? "tone-ink-faint" : "tone-border-strong");
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: AUDIO_PLAYER_BAR_MIN_WIDTH[size()],
        height: "100%",
        borderRadius: 9999,
        backgroundColor: state.played ? playedColor : unplayedColor,
        transform: `scaleY(${Math.max(0, state.scale).toFixed(3)})`,
        transformOrigin: "center",
        ...transitionStyle(axis, "background-color, transform", {
          durationMs: TONE_DURATIONS.micro ?? 110,
          easing: "out",
        }),
      } as ViewStyle;
    },
    /** Compact-mode elapsed time: 12pt muted tabular, non-shrinking. */
    get smTimeStyle(): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.xs,
        lineHeight: metrics.text.xs * metrics.leadingBody,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        flexShrink: 0,
      } as TextStyle;
    },
    /** Trailing rate + mute cluster: 4pt gaps, non-shrinking. */
    get controlsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        flexShrink: 0,
      } as ViewStyle;
    },
    /** Rate button: 28pt tall, 44pt min width, 6pt corners, press transition. */
    get rateButtonStyle(): ViewStyle {
      return {
        height: AUDIO_PLAYER_BUTTON_SIZE,
        minWidth: AUDIO_PLAYER_RATE_MIN_WIDTH,
        paddingHorizontal: 6,
        borderRadius: m().radii.sm,
        borderCurve: "continuous",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        ...pressTransition(axis),
      } as ViewStyle;
    },
    get rateButtonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") } as ViewStyle;
    },
    get rateButtonActiveStyle(): ViewStyle {
      return { scale: 0.98 } as ViewStyle;
    },
    get rateButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() } as ViewStyle;
    },
    /** Rate text: 12pt / 500 secondary (ink on hover), tabular. */
    rateLabelStyle(hovered: boolean): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.xs,
        fontWeight: 500,
        lineHeight: metrics.text.xs * metrics.leadingBody,
        color: toneColor(hovered ? "tone-ink" : "tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
      } as TextStyle;
    },
    /** Touch slop widening the 28pt rate button to 44pt (none with a pointer). */
    get rateHitSlop(): number | undefined {
      return hitSlopFor(AUDIO_PLAYER_BUTTON_SIZE, axis);
    },
    /** Mute toggle: 28×28pt, 6pt corners, press transition. */
    get muteButtonStyle(): ViewStyle {
      return {
        width: AUDIO_PLAYER_BUTTON_SIZE,
        height: AUDIO_PLAYER_BUTTON_SIZE,
        borderRadius: m().radii.sm,
        borderCurve: "continuous",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        ...pressTransition(axis),
      } as ViewStyle;
    },
    get muteButtonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") } as ViewStyle;
    },
    get muteButtonActiveStyle(): ViewStyle {
      return { scale: 0.95 } as ViewStyle;
    },
    get muteButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() } as ViewStyle;
    },
    /** Mute glyph size: 15pt. */
    get muteGlyphSize(): number {
      return AUDIO_PLAYER_MUTE_GLYPH_SIZE;
    },
    /** Mute glyph tint: muted → ink on hover, else muted. */
    muteGlyphTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-muted");
    },
    /** Touch slop widening the 28pt mute button to 44pt (none with a pointer). */
    get muteHitSlop(): number | undefined {
      return hitSlopFor(AUDIO_PLAYER_BUTTON_SIZE, axis);
    },
    /** Error line: 13pt danger ink, 6pt top margin. */
    get errorStyle(): TextStyle {
      const metrics = m();
      return {
        marginTop: 6,
        fontSize: metrics.text.sm,
        lineHeight: metrics.text.sm * metrics.leadingBody,
        color: toneColor("tone-danger-ink"),
      } as TextStyle;
    },
  };
}

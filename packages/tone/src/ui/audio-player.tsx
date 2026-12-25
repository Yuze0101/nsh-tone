/**
 * ToneAudioPlayer — Tone UI's audio waveform player on NSH `View`/`Text` +
 * `AudioPlayer`.
 *
 * A `.tone-card` surface in `sm` (compact 32pt play pill row with elapsed
 * time) or `md` (title / subtitle / elapsed-of-total header over a 36pt row)
 * with a circular primary/accent play button (0.95 press scale, bevel
 * shadow), a waveform scrubber of pill bars (played ink/accent, unplayed
 * `tone-border-strong` → `faint` on hover, current bar boosted 0.14 while
 * playing in full motion), seek by press/drag (PanResponder, RTL-mirrored)
 * and keyboard (Left/Right 5s, Shift 10s, Home/End, Space toggles play), a
 * playback-rate cycle button (default 1× → 1.25× → 1.5× → 2×), an `md` mute
 * toggle, and a `role="alert"` error line.
 *
 * With `src`, playback streams through NSH `AudioPlayer` (`open`/`resume`/
 * `pause`/`seek`/`set`/`close`; rate clamped to 0.5–2; `end` resets playing;
 * errors call `onAudioError` and show the error line). Without `src`, a
 * deterministic 100 ms preview clock advances `currentTime` at the current
 * rate until the duration, then resets to 0 and pauses — useful for demos and
 * TTS placeholders.
 */
import {
  AudioPlayer as NshAudioPlayer,
  Canvas,
  cleanup,
  effect,
  locale as nshLocale,
  PanResponder,
  Path2D,
  signal,
  Text,
  untracked,
  View,
  type JSX,
  type KeyEvent,
  type TextStyle,
  type ViewStyle,
} from "nsh";
import {
  AUDIO_PLAYER_TIME_STEP_LARGE_SECONDS,
  AUDIO_PLAYER_TIME_STEP_SECONDS,
  audioPlayerBarScale,
  audioPlayerLook,
  clampAudioPlayerRate,
  formatAudioTime,
  read,
  resolveAudioPlayerCopy,
  resolveAudioPlayerDuration,
  resolveAudioPlayerPeaks,
  resolveAudioPlayerProgress,
  resolveAudioPlayerRate,
  resolveAudioPlayerRates,
  resolveAudioPlayerSeekFraction,
  resolveAudioPlayerSize,
  resolveAudioPlayerTone,
  type AudioPlayerBarStyleState,
  type Live,
  type ToneAudioPlayerSize,
  type ToneAudioPlayerTone,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";

export type { ToneAudioPlayerSize, ToneAudioPlayerTone };

export interface ToneAudioPlayerProps {
  /** Optional audio source URL/path. When omitted, a deterministic preview clock runs. */
  src?: Live<string | undefined>;
  /** Track title shown in standard (`md`) mode. */
  title?: string | JSX.Element;
  /** Secondary metadata (e.g. speaker or recording date). */
  subtitle?: string | JSX.Element;
  /** Duration in seconds (used when `src` is omitted or before metadata loads; default 94). */
  duration?: Live<number | undefined>;
  /** Normalized waveform bar amplitudes in `[0.12, 1]` (default 32 bars). */
  peaks?: Live<readonly number[] | undefined>;
  /** Playback rates cycled by the speed button (default `[1, 1.25, 1.5, 2]`). */
  playbackRates?: Live<readonly number[] | undefined>;
  /** Compact inline row (`sm`) or full card (`md`, default). */
  size?: Live<ToneAudioPlayerSize | undefined>;
  /** Active waveform & play button tint (default `"primary"`). */
  tone?: Live<ToneAudioPlayerTone | undefined>;
  /** Show the mute toggle in `md` mode (default true). */
  showMute?: Live<boolean | undefined>;
  /** Locale for labels/error copy (any `zh*` reads Chinese; default NSH locale or `"en"`). */
  locale?: Live<string | undefined>;
  /** Right-to-left layout: mirrors transport order, seeks and track keys (NSH addition). */
  rtl?: Live<boolean | undefined>;
  onPlayChange?: (playing: boolean) => void;
  onSeek?: (seconds: number) => void;
  /** Fired when audio playback or loading fails (e.g. autoplay policy or invalid source). */
  onAudioError?: (error: unknown) => void;
  /** Accessible name for the player region (NSH addition). */
  accessibilityLabel?: string | null;
  className?: string;
  class?: string;
  style?: Live<ViewStyle | undefined>;
  testID?: string;
}

interface AudioPlayerBar {
  index: number;
  amp: number;
}

/** Local stroke glyph for Lucide's `play` (polygon 6 3 → 20 12 → 6 21), optically nudged 0.5pt right. */
function PlayGlyph(props: { size: number; tint: string; testID?: string }) {
  return (
    <Canvas
      testID={props.testID}
      style={{ width: props.size, height: props.size, pointerEvents: "none" }}
      draw={(cx: any, { width }: { width: number }) => {
        const scale = width / 24;
        cx.save();
        cx.scale(scale, scale);
        cx.translate(0.5 / scale, 0);
        cx.strokeStyle = props.tint;
        cx.lineWidth = (TONE_ICON_STROKE * 24) / props.size;
        cx.lineCap = "round";
        cx.lineJoin = "round";
        cx.stroke(new Path2D("M6 3 20 12 6 21Z"));
        cx.restore();
      }}
    />
  );
}

/** Local stroke glyph for Lucide's `volume-2` / `volume-x` (speaker cone plus waves or an x). */
function VolumeGlyph(props: { muted: boolean; size: number; tint: string; testID?: string }) {
  return (
    <Canvas
      testID={props.testID}
      style={{ width: props.size, height: props.size, pointerEvents: "none" }}
      draw={(cx: any, { width }: { width: number }) => {
        const scale = width / 24;
        cx.save();
        cx.scale(scale, scale);
        cx.strokeStyle = props.tint;
        cx.lineWidth = (TONE_ICON_STROKE * 24) / props.size;
        cx.lineCap = "round";
        cx.lineJoin = "round";
        cx.stroke(new Path2D("M11 5 6 9H2v6h4l5 4V5z"));
        if (props.muted) {
          cx.stroke(new Path2D("m22 9-6 6"));
          cx.stroke(new Path2D("m16 9 6 6"));
        } else {
          cx.stroke(new Path2D("M15.54 8.46a5 5 0 0 1 0 6.07"));
          cx.stroke(new Path2D("M19.07 4.93a10 10 0 0 1 0 14.14"));
        }
        cx.restore();
      }}
    />
  );
}

function hasSlot(value: string | JSX.Element | undefined): boolean {
  return value !== undefined && value !== null && value !== "";
}

export function ToneAudioPlayer(props: ToneAudioPlayerProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const locale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const copy = () => resolveAudioPlayerCopy(locale());
  const source = (): string | undefined => {
    const raw = read(props.src);
    return typeof raw === "string" && raw.length > 0 ? raw : undefined;
  };
  const fallbackDuration = () => resolveAudioPlayerDuration(read(props.duration));
  const peaks = () => resolveAudioPlayerPeaks(read(props.peaks));
  const rates = () => resolveAudioPlayerRates(read(props.playbackRates));
  const showMute = () => resolveAudioPlayerSize(read(props.size)) === "md" && (read(props.showMute) ?? true);

  const look = audioPlayerLook({
    size: props.size,
    tone: props.tone,
    rtl: props.rtl,
    style: props.style,
  });

  const playing = signal(false);
  const muted = signal(false);
  const rateIndex = signal(0);
  const currentTime = signal(0);
  const mediaDuration = signal<number | undefined>(undefined);
  const dragging = signal(false);
  const audioError = signal(false);
  const trackWidth = signal(0);
  const hoveredTrack = signal(false);
  const hoveredRate = signal(false);
  const hoveredMute = signal(false);

  const effectiveDuration = () => {
    const loaded = mediaDuration();
    const baseDuration =
      loaded !== undefined && Number.isFinite(loaded) && loaded > 0 ? loaded : fallbackDuration();
    return Math.max(1, baseDuration);
  };
  const currentRate = () => resolveAudioPlayerRate(rates(), rateIndex());

  let player: NshAudioPlayer | null = null;
  let detach: Array<() => void> = [];
  let playerSource: string | undefined;
  let errorReported = false;
  let sentRate: number | undefined;
  let sentVolume: number | undefined;

  const failAudio = (error: unknown) => {
    if (errorReported) return;
    errorReported = true;
    playing.set(false);
    audioError.set(true);
    props.onPlayChange?.(false);
    props.onAudioError?.(error);
  };

  const teardownPlayer = () => {
    for (const off of detach) {
      try {
        off();
      } catch {
        // Listener already detached.
      }
    }
    detach = [];
    if (player) {
      try {
        player.dispose();
      } catch {
        // Already freed.
      }
    }
    player = null;
    playerSource = undefined;
    sentRate = undefined;
    sentVolume = undefined;
  };

  const setupPlayer = (nextSource: string | undefined) => {
    teardownPlayer();
    playing.set(false);
    currentTime.set(0);
    mediaDuration.set(undefined);
    audioError.set(false);
    dragging.set(false);
    errorReported = false;
    if (!nextSource) return;
    try {
      const initialRate = clampAudioPlayerRate(currentRate());
      const initialVolume = muted() ? 0 : 1;
      const created = new NshAudioPlayer(nextSource, { rate: initialRate, volume: initialVolume });
      player = created;
      playerSource = nextSource;
      sentRate = initialRate;
      sentVolume = initialVolume;
      detach.push(
        created.on("load", (load) => {
          if (Number.isFinite(load.duration) && load.duration > 0) mediaDuration.set(load.duration);
          audioError.set(false);
          errorReported = false;
        }),
      );
      detach.push(
        created.on("progress", (progress) => {
          if (Number.isFinite(progress.duration) && progress.duration > 0) {
            mediaDuration.set(progress.duration);
          }
          if (!dragging()) currentTime.set(progress.currentTime);
        }),
      );
      detach.push(
        created.on("end", () => {
          playing.set(false);
          props.onPlayChange?.(false);
        }),
      );
      detach.push(
        created.on("error", (error) => {
          failAudio(error);
        }),
      );
    } catch (error) {
      failAudio(error);
    }
  };

  const ensurePlayer = (): NshAudioPlayer | null => {
    const nextSource = source();
    if (!nextSource) return null;
    if (player && playerSource === nextSource) return player;
    setupPlayer(nextSource);
    return player;
  };

  // Create/dispose the streaming player when `src` changes. Construction and
  // failure callbacks run untracked so user handlers never subscribe the effect.
  effect(() => {
    const next = source();
    if (next === playerSource) return;
    untracked(() => setupPlayer(next));
  });

  // Without a source, keep the deterministic duration in sync with `duration`.
  effect(() => {
    const fb = fallbackDuration();
    if (!source()) mediaDuration.set(fb);
  });

  const seekToFraction = (fraction: number) => {
    const clamped = Math.min(1, Math.max(0, fraction));
    const duration = effectiveDuration();
    const nextSeconds = clamped * duration;
    currentTime.set(nextSeconds);
    if (source()) {
      const active = ensurePlayer();
      if (active) {
        try {
          active.seek(nextSeconds);
        } catch {
          // Seeking a freed player leaves the local position in place.
        }
      }
    }
    props.onSeek?.(nextSeconds);
  };

  const togglePlay = () => {
    const nextSource = source();
    if (nextSource) {
      const active = ensurePlayer();
      if (!active) return;
      if (playing()) {
        try {
          active.pause();
        } catch {
          // Freed player: still reflect paused locally.
        }
        playing.set(false);
        props.onPlayChange?.(false);
      } else {
        audioError.set(false);
        errorReported = false;
        let request: Promise<void> | undefined;
        try {
          request = active.play();
        } catch (error) {
          failAudio(error);
          return;
        }
        if (request && typeof request.then === "function") {
          void request
            .then(() => {
              if (player !== active) return;
              audioError.set(false);
              playing.set(true);
              props.onPlayChange?.(true);
            })
            .catch((error: unknown) => {
              if (player !== active) return;
              failAudio(error);
            });
        } else {
          audioError.set(false);
          playing.set(true);
          props.onPlayChange?.(true);
        }
      }
      return;
    }
    const next = !playing();
    playing.set(next);
    props.onPlayChange?.(next);
  };

  // Deterministic preview clock (100ms tick scaled by the current rate) when no `src` is set.
  let previewTimer: ReturnType<typeof setInterval> | undefined;
  const stopPreviewTimer = () => {
    if (previewTimer !== undefined) {
      clearInterval(previewTimer);
      previewTimer = undefined;
    }
  };
  const armPreviewTimer = () => {
    stopPreviewTimer();
    if (source() || !playing()) return;
    const rate = currentRate();
    const duration = effectiveDuration();
    previewTimer = setInterval(() => {
      if (source() || !playing()) return;
      const next = currentTime() + (100 / 1000) * rate;
      if (next >= duration) {
        playing.set(false);
        currentTime.set(0);
        props.onPlayChange?.(false);
      } else {
        currentTime.set(next);
      }
    }, 100);
  };
  effect(() => {
    source();
    playing();
    currentRate();
    effectiveDuration();
    armPreviewTimer();
  });

  // Mirror rate/mute changes onto the streaming player only when they differ.
  const syncPlayerSettings = () => {
    if (!player) return;
    const nextRate = clampAudioPlayerRate(currentRate());
    if (sentRate !== nextRate) {
      try {
        player.rate = nextRate;
        sentRate = nextRate;
      } catch {
        // Out-of-range rates never reach the player (clamped); ignore freed players.
      }
    }
    const nextVolume = muted() ? 0 : 1;
    if (sentVolume !== nextVolume) {
      try {
        player.volume = nextVolume;
        sentVolume = nextVolume;
      } catch {
        // Ignore freed players.
      }
    }
  };
  effect(() => {
    currentRate();
    muted();
    syncPlayerSettings();
  });

  cleanup(() => {
    stopPreviewTimer();
    teardownPlayer();
  });

  const cycleRate = () => {
    const count = rates().length;
    if (count <= 1) return;
    const normalized = ((rateIndex() % count) + count) % count;
    rateIndex.set((normalized + 1) % count);
  };

  const toggleMute = () => {
    muted.set(!muted());
  };

  const seekFromPointer = (x: number) => {
    const fraction = resolveAudioPlayerSeekFraction(x, trackWidth(), look.isRtl);
    if (fraction !== null) seekToFraction(fraction);
  };

  const panHandlers = PanResponder.create({
    onPanResponderGrant: (e) => {
      dragging.set(true);
      seekFromPointer(e.locationX);
    },
    onPanResponderMove: (e) => {
      if (dragging()) seekFromPointer(e.locationX);
    },
    onPanResponderRelease: () => dragging.set(false),
    onPanResponderTerminate: () => dragging.set(false),
    onPanResponderTerminationRequest: () => false,
  }).panHandlers;

  const handleTrackKeyDown = (e: KeyEvent) => {
    if (e.isComposing) return;
    const duration = effectiveDuration();
    const current = currentTime();
    const step = e.modifiers?.shift
      ? AUDIO_PLAYER_TIME_STEP_LARGE_SECONDS
      : AUDIO_PLAYER_TIME_STEP_SECONDS;
    const forwardKey = look.isRtl ? "ArrowLeft" : "ArrowRight";
    const backwardKey = look.isRtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === forwardKey) {
      seekToFraction((current + step) / duration);
    } else if (e.key === backwardKey) {
      seekToFraction((current - step) / duration);
    } else if (e.key === "Home") {
      seekToFraction(0);
    } else if (e.key === "End") {
      seekToFraction(1);
    } else if (e.key === " ") {
      togglePlay();
    }
  };

  const hasHeader = () => look.size !== "sm" && (hasSlot(props.title) || hasSlot(props.subtitle));

  const renderSlot = (
    value: string | JSX.Element | undefined,
    textStyle: TextStyle,
    wrapStyle: ViewStyle,
    testID: string | undefined,
  ): JSX.Element | null => {
    if (value === undefined || value === null || value === "") return null;
    return typeof value === "string" ? (
      <Text testID={testID} style={textStyle}>
        {value}
      </Text>
    ) : (
      <View testID={testID} style={wrapStyle}>
        {value}
      </View>
    );
  };

  const renderHeader = (): JSX.Element => (
    <View testID={base("header")} style={look.headerStyle}>
      <View style={look.headerMainStyle}>
        {renderSlot(props.title, look.titleStyle, look.titleWrapStyle, base("title"))}
        {renderSlot(props.subtitle, look.subtitleStyle, look.subtitleWrapStyle, base("subtitle"))}
      </View>
      <Text testID={base("time")} style={look.headerTimeStyle}>
        {`${formatAudioTime(currentTime())} / ${formatAudioTime(effectiveDuration())}`}
      </Text>
    </View>
  );

  const barItems = (): AudioPlayerBar[] => peaks().map((amp, index) => ({ index, amp }));

  const barState = (index: number, amp: number): AudioPlayerBarStyleState => {
    const count = peaks().length;
    const total = count > 0 ? count : 1;
    const progress = resolveAudioPlayerProgress(currentTime(), effectiveDuration());
    const played = (index + 0.5) / total <= progress;
    const activeIndex = Math.floor(progress * total);
    const isCurrent = playing() && index === activeIndex;
    const reduced = look.reducedMotion;
    return { played, hovered: hoveredTrack(), scale: audioPlayerBarScale(amp, isCurrent, playing(), reduced) };
  };

  const renderBar = (bar: () => AudioPlayerBar): JSX.Element => (
    <View
      testID={base(`bar-${bar().index}`)}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={look.barStyle(barState(bar().index, bar().amp))}
    />
  );

  const resolvedAccessibilityLabel = () => {
    const override = props.accessibilityLabel;
    return override === null ? undefined : override;
  };

  return (
    <View
      testID={props.testID}
      accessibilityLabel={resolvedAccessibilityLabel()}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <If when={hasHeader()}>{() => renderHeader()}</If>
      <View testID={base("row")} style={look.rowStyle}>
        <View
          testID={base("play")}
          role="button"
          accessibilityLabel={playing() ? copy().pauseLabel : copy().playLabel}
          hitSlop={look.playHitSlop}
          onPress={togglePlay}
          style={look.playButtonStyle}
          hoverStyle={look.playButtonHoverStyle}
          activeStyle={look.playButtonActiveStyle}
          focusVisibleStyle={look.playButtonFocusVisibleStyle}
        >
          <If when={playing()}>
            {() => (
              <ToneIcon
                testID={base("play-glyph")}
                name="pause"
                size={look.playGlyphSize}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={look.playGlyphTint}
              />
            )}
          </If>
          <If when={!playing()}>
            {() => (
              <PlayGlyph
                testID={base("play-glyph")}
                size={look.playGlyphSize}
                tint={look.playGlyphTint}
              />
            )}
          </If>
        </View>
        <View
          testID={base("track")}
          role="adjustable"
          focusable
          accessibilityLabel={copy().progressLabel}
          accessibilityValue={{
            min: 0,
            max: Math.round(effectiveDuration()),
            now: Math.round(currentTime()),
            text: `${formatAudioTime(currentTime())} / ${formatAudioTime(effectiveDuration())}`,
          }}
          onLayout={(e) => {
            const width = e.bounds.size.width;
            if (Number.isFinite(width) && width > 0) trackWidth.set(width);
          }}
          onPress={(e) => {
            // Keyboard activation (detail 0) is handled by onKeyDown: Space toggles playback.
            if (e.clickCount === 0) return;
            seekFromPointer(e.position.x);
          }}
          onMouseEnter={() => hoveredTrack.set(true)}
          onMouseLeave={() => hoveredTrack.set(false)}
          onKeyDown={handleTrackKeyDown}
          style={look.trackStyle}
          focusVisibleStyle={look.trackFocusVisibleStyle}
          {...panHandlers}
          panActivation={{ activeOffsetX: 4, failOffsetY: 16 }}
        >
          <Each of={barItems()} key={(bar) => bar.index}>
            {(bar) => renderBar(bar)}
          </Each>
        </View>
        <If when={look.size === "sm"}>
          {() => (
            <Text testID={base("current-time")} style={look.smTimeStyle}>
              {formatAudioTime(currentTime())}
            </Text>
          )}
        </If>
        <View testID={base("controls")} style={look.controlsStyle}>
          <If when={rates().length > 1}>
            {() => (
              <View
                testID={base("rate")}
                role="button"
                accessibilityLabel={copy().speedLabel}
                hitSlop={look.rateHitSlop}
                onPress={cycleRate}
                onMouseEnter={() => hoveredRate.set(true)}
                onMouseLeave={() => hoveredRate.set(false)}
                style={look.rateButtonStyle}
                hoverStyle={look.rateButtonHoverStyle}
                activeStyle={look.rateButtonActiveStyle}
                focusVisibleStyle={look.rateButtonFocusVisibleStyle}
              >
                <Text testID={base("rate-label")} style={look.rateLabelStyle(hoveredRate())}>
                  {`${currentRate()}×`}
                </Text>
              </View>
            )}
          </If>
          <If when={showMute()}>
            {() => (
              <View
                testID={base("mute")}
                role="button"
                accessibilityLabel={muted() ? copy().unmuteLabel : copy().muteLabel}
                hitSlop={look.muteHitSlop}
                onPress={toggleMute}
                onMouseEnter={() => hoveredMute.set(true)}
                onMouseLeave={() => hoveredMute.set(false)}
                style={look.muteButtonStyle}
                hoverStyle={look.muteButtonHoverStyle}
                activeStyle={look.muteButtonActiveStyle}
                focusVisibleStyle={look.muteButtonFocusVisibleStyle}
              >
                <VolumeGlyph
                  testID={base("mute-glyph")}
                  muted={muted()}
                  size={look.muteGlyphSize}
                  tint={look.muteGlyphTint(hoveredMute())}
                />
              </View>
            )}
          </If>
        </View>
      </View>
      <If when={audioError()}>
        {() => (
          <Text testID={base("error")} role="alert" style={look.errorStyle}>
            {copy().errorMessage}
          </Text>
        )}
      </If>
    </View>
  );
}

export default ToneAudioPlayer;
export const AudioPlayer = ToneAudioPlayer;
export type AudioPlayerProps = ToneAudioPlayerProps;
export type AudioPlayerSize = ToneAudioPlayerSize;
export type AudioPlayerTone = ToneAudioPlayerTone;

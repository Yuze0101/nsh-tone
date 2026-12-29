import { expect, open, test } from "nsh/test";
import {
  AUDIO_PLAYER_AMP_MIN,
  AUDIO_PLAYER_BUTTON_SIZE,
  AUDIO_PLAYER_DEFAULT_DURATION,
  AUDIO_PLAYER_DEFAULT_PEAKS,
  AUDIO_PLAYER_DEFAULT_PLAYBACK_RATES,
  AUDIO_PLAYER_GLYPH_SIZE,
  AUDIO_PLAYER_PLAY_SIZE,
  AUDIO_PLAYER_PULSE_BOOST,
  AUDIO_PLAYER_RATE_MIN_WIDTH,
  AUDIO_PLAYER_TICK_MS,
  AUDIO_PLAYER_TIME_STEP_LARGE_SECONDS,
  AUDIO_PLAYER_TIME_STEP_SECONDS,
  AUDIO_PLAYER_TRACK_GAP,
  AUDIO_PLAYER_TRACK_HEIGHT,
  audioPlayerBarScale,
  clampAudioPlayerPeak,
  clampAudioPlayerRate,
  formatAudioTime,
  resolveAudioPlayerCopy,
  resolveAudioPlayerDuration,
  resolveAudioPlayerPeaks,
  resolveAudioPlayerProgress,
  resolveAudioPlayerRate,
  resolveAudioPlayerRates,
  resolveAudioPlayerSeekFraction,
  resolveAudioPlayerSize,
  resolveAudioPlayerTone,
} from "nsh-tone";

const SEEK_LOG = (app: Awaited<ReturnType<typeof open>>) => app.texts("id:ap-seeks")[0] ?? "";
const PLAY_LOG = (app: Awaited<ReturnType<typeof open>>) => app.texts("id:ap-playing")[0] ?? "";

test("Audio player helpers: time, copy, defaults, clamping, pulse and seek fractions", () => {
  // Time: mm:ss floor, invalid/non-positive → 00:00.
  expect(formatAudioTime(0)).toBe("00:00");
  expect(formatAudioTime(-5)).toBe("00:00");
  expect(formatAudioTime(Number.NaN)).toBe("00:00");
  expect(formatAudioTime(Number.POSITIVE_INFINITY)).toBe("00:00");
  expect(formatAudioTime(1.9)).toBe("00:01");
  expect(formatAudioTime(65)).toBe("01:05");
  expect(formatAudioTime(3600)).toBe("60:00");
  expect(formatAudioTime(94)).toBe("01:34");

  // Copy: any zh* locale reads Chinese, else English.
  const en = resolveAudioPlayerCopy("en");
  expect(en).toEqual({
    playLabel: "Play audio",
    pauseLabel: "Pause audio",
    progressLabel: "Audio progress",
    speedLabel: "Cycle playback speed",
    muteLabel: "Mute",
    unmuteLabel: "Unmute",
    errorMessage: "Audio playback failed. Please try again.",
  });
  expect(resolveAudioPlayerCopy(undefined)).toEqual(en);
  const zh = resolveAudioPlayerCopy("zh-CN");
  expect(zh).toEqual({
    playLabel: "开始播放",
    pauseLabel: "暂停播放",
    progressLabel: "音频进度",
    speedLabel: "切换播放倍速",
    muteLabel: "静音",
    unmuteLabel: "取消静音",
    errorMessage: "音频加载或播放失败，请稍后重试",
  });
  expect(resolveAudioPlayerCopy("zh")).toEqual(zh);

  // Size, tone, duration, peaks and rates resolve with Tone's fallbacks.
  expect(resolveAudioPlayerSize("sm")).toBe("sm");
  expect(resolveAudioPlayerSize("md")).toBe("md");
  expect(resolveAudioPlayerSize(undefined)).toBe("md");
  expect(resolveAudioPlayerSize("xl")).toBe("md");
  expect(resolveAudioPlayerTone("accent")).toBe("accent");
  expect(resolveAudioPlayerTone("primary")).toBe("primary");
  expect(resolveAudioPlayerTone(undefined)).toBe("primary");
  expect(resolveAudioPlayerTone("ghost")).toBe("primary");
  expect(resolveAudioPlayerDuration(60)).toBe(60);
  expect(resolveAudioPlayerDuration(0)).toBe(94);
  expect(resolveAudioPlayerDuration(-3)).toBe(94);
  expect(resolveAudioPlayerDuration(Number.NaN)).toBe(94);
  expect(resolveAudioPlayerDuration(undefined)).toBe(94);
  expect(AUDIO_PLAYER_DEFAULT_DURATION).toBe(94);
  expect(AUDIO_PLAYER_DEFAULT_PEAKS.length).toBe(32);
  expect(AUDIO_PLAYER_DEFAULT_PEAKS[0]).toBe(0.28);
  expect(AUDIO_PLAYER_DEFAULT_PEAKS[31]).toBe(0.32);
  expect(resolveAudioPlayerPeaks(undefined)).toBe(AUDIO_PLAYER_DEFAULT_PEAKS);
  expect(resolveAudioPlayerPeaks([])).toBe(AUDIO_PLAYER_DEFAULT_PEAKS);
  const customPeaks = [0.2, 0.5, 1, 0.4];
  expect(resolveAudioPlayerPeaks(customPeaks)).toBe(customPeaks);
  expect(resolveAudioPlayerRates(undefined)).toBe(AUDIO_PLAYER_DEFAULT_PLAYBACK_RATES);
  expect(AUDIO_PLAYER_DEFAULT_PLAYBACK_RATES).toEqual([1, 1.25, 1.5, 2]);
  expect(resolveAudioPlayerRates([])).toEqual([]);
  expect(resolveAudioPlayerRates([1, 2])).toEqual([1, 2]);

  // Rate indexing wraps and falls back to 1.
  const rates = [1, 1.25, 1.5, 2];
  expect(resolveAudioPlayerRate(rates, 0)).toBe(1);
  expect(resolveAudioPlayerRate(rates, 3)).toBe(2);
  expect(resolveAudioPlayerRate(rates, 4)).toBe(1);
  expect(resolveAudioPlayerRate(rates, -1)).toBe(2);
  expect(resolveAudioPlayerRate([], 0)).toBe(1);
  expect(resolveAudioPlayerRate([Number.NaN, 0, -2, 1.5], 0)).toBe(1);
  expect(resolveAudioPlayerRate([Number.NaN, 1.5], 1)).toBe(1.5);

  // Progress in [0, 1]; invalid durations fall back to 1s.
  expect(resolveAudioPlayerProgress(0, 60)).toBe(0);
  expect(resolveAudioPlayerProgress(-4, 60)).toBe(0);
  expect(resolveAudioPlayerProgress(30, 60)).toBe(0.5);
  expect(resolveAudioPlayerProgress(90, 60)).toBe(1);
  expect(resolveAudioPlayerProgress(5, 0)).toBe(1);
  expect(resolveAudioPlayerProgress(Number.NaN, 60)).toBe(0);

  // Peak clamping: [0.16, 1], non-finite → 0.16.
  expect(AUDIO_PLAYER_AMP_MIN).toBe(0.16);
  expect(clampAudioPlayerPeak(0)).toBe(0.16);
  expect(clampAudioPlayerPeak(0.5)).toBe(0.5);
  expect(clampAudioPlayerPeak(2)).toBe(1);
  expect(clampAudioPlayerPeak(Number.NaN)).toBe(0.16);

  // Bar pulse: +0.14 capped at 1, only for the current bar while playing in full motion.
  expect(AUDIO_PLAYER_PULSE_BOOST).toBe(0.14);
  expect(audioPlayerBarScale(0.5, true, true, false)).toBeCloseTo(0.64, 5);
  expect(audioPlayerBarScale(0.95, true, true, false)).toBe(1);
  expect(audioPlayerBarScale(0.5, true, true, true)).toBe(0.5);
  expect(audioPlayerBarScale(0.5, true, false, false)).toBe(0.5);
  expect(audioPlayerBarScale(0.5, false, true, false)).toBe(0.5);
  expect(audioPlayerBarScale(0, true, true, false)).toBeCloseTo(0.3, 5);

  // NSH AudioPlayer rate clamp (0.5–2) and seek fraction mapping (RTL mirrored).
  expect(clampAudioPlayerRate(0.1)).toBe(0.5);
  expect(clampAudioPlayerRate(1.25)).toBe(1.25);
  expect(clampAudioPlayerRate(3)).toBe(2);
  expect(clampAudioPlayerRate(Number.NaN)).toBe(1);
  expect(resolveAudioPlayerSeekFraction(125, 250)).toBe(0.5);
  expect(resolveAudioPlayerSeekFraction(500, 250)).toBe(1);
  expect(resolveAudioPlayerSeekFraction(-20, 250)).toBe(0);
  expect(resolveAudioPlayerSeekFraction(50, 200, true)).toBe(0.75);
  expect(resolveAudioPlayerSeekFraction(250, 200, true)).toBe(0);
  expect(resolveAudioPlayerSeekFraction(10, 0)).toBeNull();
  expect(resolveAudioPlayerSeekFraction(Number.NaN, 200)).toBeNull();

  // Metrics constants mirror Tone's layout.
  expect(AUDIO_PLAYER_TICK_MS).toBe(100);
  expect(AUDIO_PLAYER_TIME_STEP_SECONDS).toBe(5);
  expect(AUDIO_PLAYER_TIME_STEP_LARGE_SECONDS).toBe(10);
  expect(AUDIO_PLAYER_PLAY_SIZE).toEqual({ sm: 32, md: 36 });
  expect(AUDIO_PLAYER_GLYPH_SIZE).toEqual({ sm: 13, md: 15 });
  expect(AUDIO_PLAYER_TRACK_HEIGHT).toEqual({ sm: 28, md: 36 });
  expect(AUDIO_PLAYER_TRACK_GAP).toEqual({ sm: 2, md: 3 });
  expect(AUDIO_PLAYER_BUTTON_SIZE).toBe(28);
  expect(AUDIO_PLAYER_RATE_MIN_WIDTH).toBe(44);
});

test("ToneAudioPlayer renders md cards, sm rows, custom slots, RTL and light tokens", async () => {
  const app = await open("./entries/audio-player.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("text:AudioPlayer fixtures", { timeout: 3000 });
  const texts = app.texts().join("|");
  for (const s of [
    "Voice memo",
    "Recorded yesterday",
    "00:00 / 01:00",
    "Episode 12",
    "语音备忘",
    "昨天录制",
    "00:00 / 01:34",
    "No extras",
    "00:00 / 00:45",
    "RTL",
    "00:00 / 00:40",
    "Custom title",
    "Custom sub",
    "00:00 / 00:20",
    "00:00",
    "1×",
  ]) {
    expect(texts).toContain(s);
  }

  // md card: 420×126; 16pt padding, header (title 281×22, subtitle, time 93×21), 36pt row.
  expect(app.layout("id:ap-md")).toEqual({ x: 20, y: 61, width: 420, height: 126, hidden: false, clipped: false });
  expect(app.layout("id:ap-md-header")).toMatchObject({ x: 37, y: 78, width: 386, height: 44 });
  expect(app.layout("id:ap-md-title")).toMatchObject({ x: 37, y: 78, width: 281, height: 22 });
  expect(app.layout("id:ap-md-subtitle")).toMatchObject({ x: 37, y: 100, width: 281, height: 22 });
  expect(app.layout("id:ap-md-time")).toMatchObject({ x: 330, y: 79, width: 93, height: 21 });
  expect(app.layout("id:ap-md-row")).toMatchObject({ x: 37, y: 134, width: 386, height: 36 });
  expect(app.layout("id:ap-md-play")).toMatchObject({ x: 37, y: 134, width: 36, height: 36 });
  expect(app.layout("id:ap-md-play-glyph")).toMatchObject({ x: 48, y: 144, width: 15, height: 15 });
  expect(app.layout("id:ap-md-track")).toMatchObject({ x: 85, y: 134, width: 250, height: 36 });
  expect(app.layout("id:ap-md-bar-0")).toMatchObject({ x: 89, y: 134, width: 5, height: 36 });
  expect(app.layout("id:ap-md-bar-31")).toMatchObject({ x: 326, y: 134, width: 5, height: 36 });
  expect(app.layout("id:ap-md-controls")).toMatchObject({ x: 347, y: 138, width: 76, height: 28 });
  expect(app.layout("id:ap-md-rate")).toMatchObject({ x: 347, y: 138, width: 44, height: 28 });
  expect(app.layout("id:ap-md-rate-label")).toMatchObject({ x: 362, y: 142, width: 14, height: 19 });
  expect(app.layout("id:ap-md-mute")).toMatchObject({ x: 395, y: 138, width: 28, height: 28 });
  expect(app.layout("id:ap-md-mute-glyph")).toMatchObject({ x: 402, y: 144, width: 15, height: 15 });

  // md styles: raised card, title/subtitle/time typography, bevel play, pill bars, 6pt track.
  const root = app.viewStyle("id:ap-md")!;
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(root.borderWidths).toEqual([1, 1, 1, 1]);
  expect(root.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(root.boxShadow).toHaveLength(2);
  expect(root.boxShadow![0]!.color).toBe("#09090b09");
  const title = app.spanStyle("id:ap-md-title >> text:Voice memo");
  expect(title.color).toBe("#09090bff");
  expect(title.fontSize).toBe(14);
  expect(title.fontWeight).toBe(500);
  expect(title.lineHeight).toBeCloseTo(22.68, 1);
  const subtitle = app.spanStyle("id:ap-md-subtitle >> text:Recorded yesterday");
  expect(subtitle.color).toBe("#4c4c52ff");
  expect(subtitle.fontSize).toBe(13);
  expect(subtitle.fontWeight).toBe(400);
  expect(subtitle.lineHeight).toBeCloseTo(21.06, 1);
  const time = app.spanStyle("id:ap-md-time >> text:00:00 / 01:00");
  expect(time.color).toBe("#4c4c52ff");
  expect(time.fontSize).toBe(13);
  const play = app.viewStyle("id:ap-md-play")!;
  expect(play.backgroundColor).toBe("#09090bff");
  expect(play.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(play.boxShadow).toHaveLength(1);
  expect(play.boxShadow![0]!.color).toBe("#09090b17");
  expect(app.viewStyle("id:ap-md-bar-0")!.backgroundColor).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:ap-md-bar-31")!.backgroundColor).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:ap-md-bar-0")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.viewStyle("id:ap-md-track")!.cornerRadii).toEqual([6, 6, 6, 6]);
  const rateLabel = app.spanStyle("id:ap-md-rate-label >> text:1×");
  expect(rateLabel.color).toBe("#323236ff");
  expect(rateLabel.fontSize).toBe(12);
  expect(rateLabel.fontWeight).toBe(500);
  expect(rateLabel.lineHeight).toBeCloseTo(19.44, 1);

  // Accessibility roles, labels, value text and order.
  expect(app.accessibility("id:ap-md-play")).toMatchObject({ role: "button", label: "Play audio", name: "Play audio" });
  expect(app.accessibility("id:ap-md-track")).toMatchObject({
    role: "adjustable",
    label: "Audio progress",
    name: "Audio progress",
    value: "00:00 / 01:00",
  });
  expect(app.accessibility("id:ap-md-rate")).toMatchObject({ role: "button", label: "Cycle playback speed" });
  expect(app.accessibility("id:ap-md-mute")).toMatchObject({ role: "button", label: "Mute" });
  expect(app.accessibility("id:ap-md")!.children.map((c) => c.role)).toEqual(["button", "adjustable", "button", "button"]);

  // sm row: 320×54 card, 32pt play (13pt glyph), 149×28 track, 33pt time, 44×28 rate, no header and no mute.
  expect(app.layout("id:ap-sm")).toEqual({ x: 460, y: 61, width: 320, height: 54, hidden: false, clipped: false });
  expect(app.layout("id:ap-sm-header")).toBeNull();
  expect(app.layout("id:ap-sm-row")).toMatchObject({ x: 473, y: 72, width: 294, height: 32 });
  expect(app.layout("id:ap-sm-play")).toMatchObject({ x: 473, y: 72, width: 32, height: 32 });
  expect(app.layout("id:ap-sm-play-glyph")).toMatchObject({ x: 483, y: 81, width: 13, height: 13 });
  expect(app.layout("id:ap-sm-track")).toMatchObject({ x: 517, y: 74, width: 149, height: 28 });
  expect(app.layout("id:ap-sm-bar-0")).toMatchObject({ x: 521, y: 74, width: 34, height: 28 });
  expect(app.layout("id:ap-sm-current-time")).toMatchObject({ x: 678, y: 78, width: 33, height: 20 });
  expect(app.layout("id:ap-sm-rate")).toMatchObject({ x: 723, y: 74, width: 44, height: 28 });
  expect(app.layout("id:ap-sm-mute")).toBeNull();
  expect(app.viewStyle("id:ap-sm")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:ap-sm-play")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.viewStyle("id:ap-sm-bar-0")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.accessibility("id:ap-sm-track")).toMatchObject({ role: "adjustable", label: "Audio progress" });
  expect(app.accessibility("id:ap-sm-mute")).toBeNull();

  // zh-CN labels and accent tone.
  expect(app.accessibility("id:ap-zh-play")).toMatchObject({ role: "button", label: "开始播放" });
  expect(app.accessibility("id:ap-zh-track")).toMatchObject({ role: "adjustable", label: "音频进度" });
  expect(app.accessibility("id:ap-zh-rate")).toMatchObject({ role: "button", label: "切换播放倍速" });
  expect(app.accessibility("id:ap-zh-mute")).toMatchObject({ role: "button", label: "静音" });
  expect(app.layout("id:ap-zh")).toMatchObject({ x: 20, y: 315, width: 420, height: 126 });
  expect(app.viewStyle("id:ap-zh-play")!.backgroundColor).toBe("#09090bff");

  // Single-rate plain card: no rate or mute controls, 104pt tall (one-line header).
  expect(app.layout("id:ap-plain")).toMatchObject({ x: 460, y: 127, width: 360, height: 104 });
  expect(app.layout("id:ap-plain-row")).toMatchObject({ x: 477, y: 178, width: 326, height: 36 });
  expect(app.layout("id:ap-plain-rate")).toBeNull();
  expect(app.layout("id:ap-plain-mute")).toBeNull();
  expect(app.layout("id:ap-plain-controls")).toBeNull();

  // Custom JSX title/subtitle wrappers and a single bar filling the track's inner width.
  expect(app.layout("id:ap-custom")).toMatchObject({ x: 460, y: 360, width: 360, height: 117 });
  expect(app.layout("id:ap-custom-title")).toMatchObject({ x: 477, y: 379, width: 221, height: 16 });
  expect(app.layout("id:ap-custom-subtitle")).toMatchObject({ x: 477, y: 395, width: 221, height: 17 });
  expect(app.layout("id:ap-custom-title-text")).not.toBeNull();
  expect(app.layout("id:ap-custom-bar-0")!.width).toBe(182);

  // RTL: play on the right, controls on the left, track between them.
  expect(app.layout("id:ap-rtl-row")).toMatchObject({ x: 477, y: 295, width: 326, height: 36 });
  expect(app.layout("id:ap-rtl-play")).toMatchObject({ x: 767, y: 295, width: 36, height: 36 });
  expect(app.layout("id:ap-rtl-track")).toMatchObject({ x: 565, y: 295, width: 190, height: 36 });
  expect(app.layout("id:ap-rtl-controls")).toMatchObject({ x: 477, y: 299, width: 76, height: 28 });
});

test("ToneAudioPlayer preview playback: keyboard, press/drag seek, hover, rate, mute and end", async () => {
  const app = await open("./entries/audio-player.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
    clock: {},
  });
  await app.waitFor("text:AudioPlayer fixtures", { timeout: 3000 });

  // Keyboard on the focused md track: Tab ×3 (scheme → play → track); Right/Left 5s, Shift 10s, Home/End, Space.
  await app.keyboard.press("tab");
  await app.keyboard.press("tab");
  await app.keyboard.press("tab");
  await app.keyboard.press("right");
  expect(SEEK_LOG(app)).toBe("md:5");
  expect(app.texts("id:ap-md-time")[0]).toBe("00:05 / 01:00");
  await app.keyboard.press("shift+right");
  expect(SEEK_LOG(app)).toBe("md:5|md:15");
  expect(app.texts("id:ap-md-time")[0]).toBe("00:15 / 01:00");
  await app.keyboard.press("left");
  expect(SEEK_LOG(app)).toBe("md:5|md:15|md:10");
  await app.keyboard.press("shift+left");
  expect(SEEK_LOG(app)).toBe("md:5|md:15|md:10|md:0");
  await app.keyboard.press("end");
  expect(app.texts("id:ap-md-time")[0]).toBe("01:00 / 01:00");
  expect(app.accessibility("id:ap-md-track")!.value).toBe("01:00 / 01:00");
  await app.keyboard.press("home");
  expect(app.texts("id:ap-md-time")[0]).toBe("00:00 / 01:00");
  await app.keyboard.press("right");
  await app.keyboard.press("space");
  expect(PLAY_LOG(app)).toBe("md:true");
  expect(app.accessibility("id:ap-md-play")!.label).toBe("Pause audio");
  expect(app.accessibility("id:ap-md-track")!.value).toBe("00:05 / 01:00");
  await app.keyboard.press("space");
  expect(PLAY_LOG(app)).toBe("md:true|md:false");
  expect(app.accessibility("id:ap-md-play")!.label).toBe("Play audio");
  expect(SEEK_LOG(app)).toBe("md:5|md:15|md:10|md:0|md:60|md:0|md:5");

  // Pointer press on the track seeks to the pressed fraction (center → 30s).
  await app.press("id:ap-md-track");
  expect(SEEK_LOG(app)).toBe("md:5|md:15|md:10|md:0|md:60|md:0|md:5|md:30");
  expect(app.texts("id:ap-md-time")[0]).toBe("00:30 / 01:00");
  expect(app.viewStyle("id:ap-md-bar-0")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:ap-md-bar-15")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:ap-md-bar-16")!.backgroundColor).toBe("#d4d4d8ff");

  // Drag right 60pt scrubs continuously to ~44s (press at center, 2.4s per 10pt step).
  await app.drag("id:ap-md-track", { x: 60 });
  expect(SEEK_LOG(app).endsWith("md:44.4")).toBe(true);
  expect(app.texts("id:ap-md-time")[0]).toBe("00:44 / 01:00");

  // Hover: unplayed bars turn faint, rate text turns ink, mute gets the hover fill.
  await app.hover("id:ap-md-track");
  expect(app.viewStyle("id:ap-md-bar-31")!.backgroundColor).toBe("#5e5e65ff");
  await app.hover("id:ap-md-rate");
  expect(app.viewStyle("id:ap-md-bar-31")!.backgroundColor).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:ap-md-rate-label >> text:1×").color).toBe("#09090bff");
  await app.hover("id:ap-md-mute");
  expect(app.spanStyle("id:ap-md-rate-label >> text:1×").color).toBe("#323236ff");
  expect(app.viewStyle("id:ap-md-mute")!.backgroundColor).toBe("#09090b0a");

  // Rate cycles 1 → 1.25 → 1.5 → 2 → 1×; mute toggles its label.
  await app.press("id:ap-md-rate");
  expect(app.texts("id:ap-md-rate-label")[0]).toBe("1.25×");
  await app.press("id:ap-md-rate");
  expect(app.texts("id:ap-md-rate-label")[0]).toBe("1.5×");
  await app.press("id:ap-md-rate");
  expect(app.texts("id:ap-md-rate-label")[0]).toBe("2×");
  await app.press("id:ap-md-rate");
  expect(app.texts("id:ap-md-rate-label")[0]).toBe("1×");
  await app.press("id:ap-md-mute");
  expect(app.accessibility("id:ap-md-mute")!.label).toBe("Unmute");
  await app.press("id:ap-md-mute");
  expect(app.accessibility("id:ap-md-mute")!.label).toBe("Mute");

  // Manual clock: preview clock advances 1.5s from ~0.24s → 00:01, plays bar 0, and pauses cleanly.
  await app.press("id:ap-md-track", { position: { x: 1, y: 18 } });
  expect(app.texts("id:ap-md-time")[0]).toBe("00:00 / 01:00");
  await app.press("id:ap-md-play");
  expect(app.accessibility("id:ap-md-play")!.label).toBe("Pause audio");
  await app.clock!.runFor(1500);
  expect(app.texts("id:ap-md-time")[0]).toBe("00:01 / 01:00");
  expect(app.viewStyle("id:ap-md-bar-0")!.backgroundColor).toBe("#09090bff");
  expect(PLAY_LOG(app).endsWith("md:true")).toBe(true);
  await app.press("id:ap-md-play");
  expect(PLAY_LOG(app).endsWith("md:false")).toBe(true);
  expect(app.accessibility("id:ap-md-play")!.label).toBe("Play audio");
  const paused = app.texts("id:ap-md-time")[0];
  await app.clock!.runFor(500);
  expect(app.texts("id:ap-md-time")[0]).toBe(paused);

  // sm at 2× reaches 00:03 after 1.5s, then ends at 30s: resets to 00:00 and pauses.
  await app.press("id:ap-sm-rate");
  expect(app.texts("id:ap-sm-rate-label")[0]).toBe("2×");
  await app.press("id:ap-sm-play");
  await app.clock!.runFor(1500);
  expect(app.texts("id:ap-sm-current-time")[0]).toBe("00:03");
  await app.clock!.runFor(15000);
  expect(app.texts("id:ap-sm-current-time")[0]).toBe("00:00");
  expect(PLAY_LOG(app).endsWith("sm:false")).toBe(true);
  expect(app.accessibility("id:ap-sm-play")!.label).toBe("Play audio");

  // RTL press mirrors the seek: x=10 of 190pt → 94.7% → 37.9s of 40s.
  await app.press("id:ap-rtl-track", { position: { x: 10, y: 18 } });
  expect(SEEK_LOG(app).endsWith("rtl:37.9")).toBe(true);
  expect(app.texts("id:ap-rtl-time")[0]).toBe("00:37 / 00:40");
});

test("ToneAudioPlayer streams src through NSH AudioPlayer: open, resume, set, seek, pause, end", async () => {
  const app = await open("./entries/audio-player.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("text:AudioPlayer fixtures", { timeout: 3000 });
  const src = "https://example.com/memo.mp3";

  // Creating the player opens it with default volume/rate; nothing plays yet.
  let audio = app.audio();
  expect(audio).toHaveLength(1);
  expect(audio[0]).toMatchObject({ command: "open", src, volume: 1, rate: 1, position: null });
  expect(PLAY_LOG(app)).toBe("none");

  // Play: play() resolves → resume, UI flips to Pause audio, src:true logged.
  await app.press("id:ap-src-play");
  await app.waitUntil(() => app.accessibility("id:ap-src-play")?.label === "Pause audio", { timeout: 2000 });
  expect(PLAY_LOG(app)).toBe("src:true");
  audio = app.audio();
  expect(audio.map((c) => c.command)).toEqual(["open", "resume"]);
  expect(app.texts("id:ap-src-time")[0]).toBe("00:00 / 01:00");

  // Rate 1× → 1.25× sends set(rate 1.25); mute sends set(volume 0, rate kept 1.25).
  await app.press("id:ap-src-rate");
  expect(app.texts("id:ap-src-rate-label")[0]).toBe("1.25×");
  audio = app.audio();
  expect(audio[audio.length - 1]).toMatchObject({ command: "set", src, volume: 1, rate: 1.25 });
  await app.press("id:ap-src-mute");
  expect(app.accessibility("id:ap-src-mute")!.label).toBe("Unmute");
  audio = app.audio();
  expect(audio[audio.length - 1]).toMatchObject({ command: "set", src, volume: 0, rate: 1.25 });

  // Pause: pause command, label back to Play audio, src:false logged.
  await app.press("id:ap-src-play");
  expect(app.accessibility("id:ap-src-play")!.label).toBe("Play audio");
  expect(PLAY_LOG(app)).toBe("src:true|src:false");
  audio = app.audio();
  expect(audio[audio.length - 1]).toMatchObject({ command: "pause", src });

  // Seek by pressing the track center: one seek at 30s, both header and callback update.
  await app.press("id:ap-src-track");
  await app.waitUntil(() => app.texts("id:ap-src-time")[0] === "00:30 / 01:00", { timeout: 2000 });
  expect(app.texts("id:ap-seeks")[0]).toBe("src:30");
  audio = app.audio();
  expect(audio.filter((c) => c.command === "seek")).toHaveLength(1);
  expect(audio[audio.length - 1]).toMatchObject({ command: "seek", src, position: 30 });

  // Resume then reach the end: resume command, then end flips to Play audio and logs src:false.
  await app.press("id:ap-src-play");
  await app.waitUntil(() => app.accessibility("id:ap-src-play")?.label === "Pause audio", { timeout: 2000 });
  audio = app.audio();
  expect(audio[audio.length - 1]).toMatchObject({ command: "resume", src });
  await app.endAudio();
  await app.waitUntil(() => app.accessibility("id:ap-src-play")?.label === "Play audio", { timeout: 2000 });
  expect(PLAY_LOG(app)).toBe("src:true|src:false|src:true|src:false");
  expect(app.texts("id:ap-src-time")[0]).toBe("01:00 / 01:00");
});

test("ToneAudioPlayer follows dark theme tokens", async () => {
  const app = await open("./entries/audio-player.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("text:AudioPlayer fixtures", { timeout: 3000 });
  await app.press("id:ap-scheme");
  await app.waitUntil(() => app.viewStyle("id:ap-md")?.backgroundColor === "#171719ff", { timeout: 2000 });

  const root = app.viewStyle("id:ap-md")!;
  expect(root.backgroundColor).toBe("#171719ff");
  expect(root.borderColors![0]).toBe("#262629ff");
  expect(root.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(root.boxShadow).toHaveLength(1);
  expect(root.boxShadow![0]!.color).toBe("#00000052");
  expect(app.spanStyle("id:ap-md-title >> text:Voice memo").color).toBe("#fafafaff");
  expect(app.spanStyle("id:ap-md-subtitle >> text:Recorded yesterday").color).toBe("#b4b4baff");
  expect(app.spanStyle("id:ap-md-time >> text:00:00 / 01:00").color).toBe("#b4b4baff");
  const play = app.viewStyle("id:ap-md-play")!;
  expect(play.backgroundColor).toBe("#fafafaff");
  expect(play.boxShadow![0]!.color).toBe("#00000057");
  expect(app.viewStyle("id:ap-md-bar-0")!.backgroundColor).toBe("#3f3f44ff");
  expect(app.viewStyle("id:ap-md-bar-31")!.backgroundColor).toBe("#3f3f44ff");
  expect(app.viewStyle("id:ap-sm")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:ap-sm-play")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:ap-sm-bar-0")!.backgroundColor).toBe("#3f3f44ff");
  expect(app.spanStyle("id:ap-md-rate-label >> text:1×").color).toBe("#d4d4d8ff");
});

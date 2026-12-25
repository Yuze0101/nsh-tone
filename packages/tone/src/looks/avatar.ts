/**
 * Avatar look: Tone's `ToneAvatar` and `ToneAvatarGroup` adapted to NSH.
 *
 * Each avatar is a circular or squircle frame with a photo over a fallback.
 * The fallback tints the subtle surface and border with one of eight
 * deterministic orb palettes chosen from the seed (default: lowercased name);
 * with no initials it paints the orbit disc (two tinted radial gradients, a
 * 1pt hairline ring and a small highlight dot), and with initials it renders
 * the compact or full initials mixed 42% toward the orb hue over ink. Sizes
 * follow Tone: xs 24, sm 28, md 32 (default), lg 40 and xl 48pt with a 6 / 8 /
 * 8 / 10 / 12pt presence dot ringed 1.5pt in the surface token. Squircle
 * corner radii follow the scoped radius axis (sm → md → md → lg → xl).
 *
 * Every colour comes from theme tokens or the finishes/alpha helpers (look
 * guard enforced); the orb palette tokens mirror Tone's CSS variables.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { clampByte, hexWithAlpha, parseColor, rgbaToHex } from "../color";
import { TONE_DURATIONS } from "../motion";
import { alphaOf, read, toneColor, transitionStyle, useLookAxis, type Live } from "./common";

export type ToneAvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
/** Group size presets (no `xl`, matching ToneAvatarGroup). */
export type ToneAvatarGroupSize = Exclude<ToneAvatarSize, "xl">;
export type ToneAvatarShape = "circle" | "squircle";
export type ToneAvatarStatus = "online" | "busy" | "away" | "offline";

export interface ToneAvatarOrbToken {
  /** Primary hue token for the tint, ring, dot and initials mix. */
  readonly hueToken: string;
  /** Secondary accent token for the first radial gradient. */
  readonly accentToken: string;
}

/** Eight deterministic orb palettes (Tone's Graphite Stone … Slate Mist). */
export const TONE_AVATAR_ORBS: readonly ToneAvatarOrbToken[] = [
  { hueToken: "tone-ink-secondary", accentToken: "tone-ink-faint" },
  { hueToken: "tone-info", accentToken: "tone-info-border" },
  { hueToken: "tone-success", accentToken: "tone-success-border" },
  { hueToken: "tone-ai", accentToken: "tone-ai-border" },
  { hueToken: "tone-accent", accentToken: "tone-accent-border" },
  { hueToken: "tone-warning-ink", accentToken: "tone-warning" },
  { hueToken: "tone-danger", accentToken: "tone-danger-border" },
  { hueToken: "tone-chart-2", accentToken: "tone-chart-3" },
];

export interface ToneAvatarSizeSpec {
  readonly key: ToneAvatarSize;
  /** Frame side in points. */
  readonly box: number;
  /** Metrics text bucket used for initials and overflow counts. */
  readonly fontSizeKey: "xs" | "sm" | "caption" | "base";
  /** Presence dot diameter in points. */
  readonly dot: number;
  /** Inset of the presence dot for circle shapes (squircle overhangs by 2pt). */
  readonly dotInset: number;
  /** Scoped radius bucket used for squircle shapes. */
  readonly squircleRadiusKey: "sm" | "md" | "lg" | "xl";
}

export const TONE_AVATAR_METRICS: Readonly<Record<ToneAvatarSize, ToneAvatarSizeSpec>> = {
  xs: { key: "xs", box: 24, fontSizeKey: "xs", dot: 6, dotInset: 0, squircleRadiusKey: "sm" },
  sm: { key: "sm", box: 28, fontSizeKey: "xs", dot: 8, dotInset: 0, squircleRadiusKey: "md" },
  md: { key: "md", box: 32, fontSizeKey: "sm", dot: 8, dotInset: 0, squircleRadiusKey: "md" },
  lg: { key: "lg", box: 40, fontSizeKey: "caption", dot: 10, dotInset: 1, squircleRadiusKey: "lg" },
  xl: { key: "xl", box: 48, fontSizeKey: "base", dot: 12, dotInset: 2, squircleRadiusKey: "xl" },
};

export const TONE_AVATAR_GROUP_OVERLAP = 6;
export const TONE_AVATAR_GROUP_RING = 2;
export const TONE_AVATAR_STATUS_RING = 1.5;
export const TONE_AVATAR_ORBIT_RING_RATIO = 38 / 64;
export const TONE_AVATAR_ORBIT_DOT_RATIO = 4.4 / 64;
export const TONE_AVATAR_ORBIT_DOT_SCALE = 0.64;

export const TONE_AVATAR_STATUS_TOKENS: Readonly<Record<ToneAvatarStatus, string>> = {
  online: "tone-success",
  busy: "tone-danger",
  away: "tone-warning",
  offline: "tone-ink-faint",
};

const TONE_AVATAR_STATUS_LABELS: Readonly<
  Record<string, Readonly<Record<ToneAvatarStatus, string>>>
> = {
  en: { online: "Online", busy: "Busy", away: "Away", offline: "Offline" },
  zh: { online: "在线", busy: "忙碌", away: "离开", offline: "离线" },
  ja: { online: "オンライン", busy: "取り込み中", away: "離席中", offline: "オフライン" },
  "zh-tw": { online: "線上", busy: "忙碌", away: "離開", offline: "離線" },
  ko: { online: "온라인", busy: "바쁨", away: "자리 비움", offline: "오프라인" },
  fr: { online: "En ligne", busy: "Occupé", away: "Absent", offline: "Hors ligne" },
  de: { online: "Online", busy: "Beschäftigt", away: "Abwesend", offline: "Offline" },
  es: { online: "En línea", busy: "Ocupado", away: "Ausente", offline: "Desconectado" },
  pt: { online: "Online", busy: "Ocupado", away: "Ausente", offline: "Desconectado" },
  ar: { online: "متصل", busy: "مشغول", away: "غير متواجد", offline: "غير متصل" },
};

export const TONE_AVATAR_STATUSES: readonly ToneAvatarStatus[] = [
  "online",
  "busy",
  "away",
  "offline",
];

/** Size preset: known values resolve directly, anything else falls back to `md`. */
export function resolveAvatarSize(size?: string): ToneAvatarSize {
  return size === "xs" || size === "sm" || size === "md" || size === "lg" || size === "xl"
    ? size
    : "md";
}

export function avatarSizeSpec(size?: string): ToneAvatarSizeSpec {
  return TONE_AVATAR_METRICS[resolveAvatarSize(size)];
}

/** Group size preset: known `xs`/`sm`/`md`/`lg` resolve, anything else defaults to `sm`. */
export function resolveAvatarGroupSize(size?: string): ToneAvatarGroupSize {
  return size === "xs" || size === "sm" || size === "md" || size === "lg" ? size : "sm";
}

/** Shape: `"squircle"` stays squircle, anything else is Tone's circle. */
export function resolveAvatarShape(shape?: string): ToneAvatarShape {
  return shape === "squircle" ? "squircle" : "circle";
}

/** Presence status: one of the four known values, else `undefined`. */
export function resolveAvatarStatus(status?: string): ToneAvatarStatus | undefined {
  return status && (TONE_AVATAR_STATUSES as readonly string[]).includes(status)
    ? (status as ToneAvatarStatus)
    : undefined;
}

/** Seed text: explicit seed wins over name, trimmed and lowercased. */
export function resolveAvatarSeed(seed: string | undefined, name: string): string {
  return (seed ?? name).trim().toLowerCase();
}

/** 32-bit FNV-1a hash of the seed text (Tone's palette selector). */
export function hashToneAvatarSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface ToneAvatarOrbResolution {
  /** Index into `TONE_AVATAR_ORBS` (0–7). */
  readonly orbIndex: number;
  readonly hueToken: string;
  readonly accentToken: string;
  /** Percentages inside the orb disc (0–100). */
  readonly cx1: number;
  readonly cy1: number;
  readonly cx2: number;
  readonly cy2: number;
}

/** Deterministic orb palette and gradient centers for a seed (`"tone"` when empty). */
export function resolveToneAvatarOrb(seed?: string): ToneAvatarOrbResolution {
  const normalized = (seed ?? "").trim().toLowerCase() || "tone";
  const h = hashToneAvatarSeed(normalized);
  const mix = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0;
  const orb = TONE_AVATAR_ORBS[h % TONE_AVATAR_ORBS.length]!;
  return {
    orbIndex: h % TONE_AVATAR_ORBS.length,
    hueToken: orb.hueToken,
    accentToken: orb.accentToken,
    cx1: 22 + (mix % 18),
    cy1: 20 + ((mix >>> 5) % 18),
    cx2: 68 + ((mix >>> 10) % 16),
    cy2: 66 + ((mix >>> 15) % 18),
  };
}

/**
 * Initials: CJK takes the last character (compact) or the last two when the
 * name is three or more characters; Latin takes first + last word initials,
 * camel-case capitals, or the first two letters, uppercased.
 */
export function extractToneAvatarInitials(name: string, compact: boolean): string {
  const trimmed = name.trim();
  if (!trimmed) return "";

  if (/[\u4e00-\u9fff]/.test(trimmed)) {
    const clean = trimmed.replace(/\s+/g, "");
    if (compact) return clean.slice(-1);
    return clean.length >= 3 ? clean.slice(-2) : clean;
  }

  const parts = trimmed.split(/[\s._-]+/).filter(Boolean);
  if (compact) {
    return (parts[0]?.[0] ?? trimmed[0] ?? "").toUpperCase();
  }
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
  }

  const single = parts[0] ?? trimmed;
  const camelCaps = single.match(/[A-Z]/g);
  if (camelCaps && camelCaps.length >= 2) {
    return `${camelCaps[0]}${camelCaps[1]}`;
  }
  return single.slice(0, 2).toUpperCase();
}

/** Localized presence label: explicit override wins, then exact/base locale, then English. */
export function resolveAvatarStatusLabel(
  status: ToneAvatarStatus,
  locale?: string,
  override?: string
): string {
  if (override && override.length > 0) return override;
  const normalized = (locale ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const table =
    TONE_AVATAR_STATUS_LABELS[normalized] ??
    TONE_AVATAR_STATUS_LABELS[normalized.split("-")[0] ?? ""] ??
    TONE_AVATAR_STATUS_LABELS.en!;
  return table[status];
}

/** Number of shown avatars and overflow count for a group (`max` defaults to 4). */
export function resolveAvatarGroupOverflow(
  total: number,
  max?: number
): { readonly shown: number; readonly extra: number } {
  const count = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
  const limit =
    max === undefined || !Number.isFinite(max) ? 4 : Math.max(0, Math.floor(max));
  const shown = Math.min(count, limit);
  return { shown, extra: count - shown };
}

/**
 * Mixes `overlay` into `base` by `weight` (0–1) in sRGB, returning an opaque
 * hex for fully opaque results or an alpha hex string via `hexWithAlpha`.
 */
export function mixToneColor(base: string, overlay: string, weight: number): string {
  const a = parseColor(base);
  const b = parseColor(overlay);
  if (!a || !b) return overlay;
  const w = Math.max(0, Math.min(1, Number.isFinite(weight) ? weight : 0));
  const r = clampByte(a.r * (1 - w) + b.r * w);
  const g = clampByte(a.g * (1 - w) + b.g * w);
  const bl = clampByte(a.b * (1 - w) + b.b * w);
  const alpha = a.a * (1 - w) + b.a * w;
  const hex = rgbaToHex({ r, g, b: bl, a: 1 });
  return alpha >= 0.999 ? hex : hexWithAlpha(hex, alpha);
}

export interface AvatarLookOptions {
  readonly name: Live<string>;
  readonly seed?: Live<string | undefined>;
  readonly size?: Live<ToneAvatarSize | undefined>;
  readonly shape?: Live<ToneAvatarShape | undefined>;
  readonly status?: Live<ToneAvatarStatus | undefined>;
  readonly statusLabel?: Live<string | undefined>;
  readonly locale?: Live<string | undefined>;
  readonly showInitials?: Live<boolean | undefined>;
  readonly compactInitials?: Live<boolean | undefined>;
  readonly style?: Live<ViewStyle | undefined>;
}

export function avatarLook(options: AvatarLookOptions) {
  const axis = useLookAxis();
  const sizeKey = () => resolveAvatarSize(read(options.size));
  const spec = () => TONE_AVATAR_METRICS[sizeKey()];
  const shape = () => resolveAvatarShape(read(options.shape));
  const status = () => resolveAvatarStatus(read(options.status));
  const seedText = () =>
    resolveAvatarSeed(read(options.seed), read(options.name, ""));
  const orb = () => resolveToneAvatarOrb(seedText());
  const hue = () => toneColor(orb().hueToken);
  const accent = () => toneColor(orb().accentToken);
  const compact = () => {
    const explicit = read(options.compactInitials);
    return explicit === undefined ? sizeKey() === "xs" || sizeKey() === "sm" : !!explicit;
  };
  const initials = () => {
    const show = read(options.showInitials);
    if (show === false) return "";
    return extractToneAvatarInitials(read(options.name, ""), compact());
  };
  const radius = () => {
    const s = spec();
    return shape() === "squircle" ? axis.metrics().radii[s.squircleRadiusKey] : s.box / 2;
  };
  const statusText = () => {
    const s = status();
    return s ? resolveAvatarStatusLabel(s, read(options.locale, "en"), read(options.statusLabel)) : "";
  };
  const statusColor = () => {
    const s = status();
    return s ? toneColor(TONE_AVATAR_STATUS_TOKENS[s]) : undefined;
  };
  const initialsFontSize = () => {
    const fontSize = axis.metrics().text[spec().fontSizeKey];
    return typeof fontSize === "number" && fontSize >= 12 ? fontSize : 12;
  };

  return {
    size: sizeKey,
    spec,
    shape,
    status,
    seedText,
    orb,
    hue,
    accent,
    compact,
    initials,
    radius,
    statusText,
    statusColor,
    /** Root box: relative, sized to the frame, shrink-resistant, start aligned. */
    get rootStyle(): ViewStyle {
      const s = spec();
      return {
        position: "relative",
        width: s.box,
        height: s.box,
        flexShrink: 0,
        alignSelf: "flex-start",
        alignItems: "center",
        justifyContent: "center",
        userSelect: "none",
        ...(read(options.style) ?? {}),
      };
    },
    /** Frame: orb-tinted subtle fill + hairline border, clipped to the shape. */
    get boxStyle(): ViewStyle {
      const s = spec();
      const hasInitials = initials().length > 0;
      return {
        position: "relative",
        width: s.box,
        height: s.box,
        borderRadius: radius(),
        borderWidth: 1,
        borderColor: mixToneColor(toneColor("tone-border"), hue(), 0.16),
        backgroundColor: mixToneColor(
          toneColor("tone-bg-subtle"),
          hue(),
          hasInitials ? 0.08 : 0.1
        ),
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
      };
    },
    /** Initials: 500 weight, 42% orb hue mixed over ink, centered on one line. */
    get initialsStyle(): TextStyle {
      const fontSize = initialsFontSize();
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: fontSize,
        color: mixToneColor(toneColor("tone-ink"), hue(), 0.42),
        textAlign: "center",
      };
    },
    /** Orbit disc: two tinted radial gradients filling the frame. */
    get ambientStyle(): ViewStyle {
      const s = spec();
      const o = orb();
      const h = hue();
      const a = accent();
      return {
        position: "absolute",
        left: 0,
        top: 0,
        width: s.box,
        height: s.box,
        pointerEvents: "none",
        backgroundImage: `radial-gradient(circle at ${o.cx1}% ${o.cy1}%, ${alphaOf(a, 0.42)} 0%, ${alphaOf(h, 0.14)} 62%, transparent 100%), radial-gradient(circle at ${o.cx2}% ${o.cy2}%, ${alphaOf(h, 0.34)} 0%, transparent 68%)`,
      };
    },
    /** Orbit hairline ring: 38/64 of the frame, 1pt, 22% hue. */
    get ambientRingStyle(): ViewStyle {
      const box = spec().box;
      const side = box * TONE_AVATAR_ORBIT_RING_RATIO;
      return {
        position: "absolute",
        width: side,
        height: side,
        left: (box - side) / 2,
        top: (box - side) / 2,
        borderRadius: side / 2,
        borderWidth: 1,
        borderColor: alphaOf(hue(), 0.22),
      };
    },
    /** Orbit highlight dot: 4.4/64 of the frame at 64% of the first gradient center. */
    get ambientDotStyle(): ViewStyle {
      const box = spec().box;
      const o = orb();
      const side = box * TONE_AVATAR_ORBIT_DOT_RATIO;
      const left = box * (o.cx1 / 100) * TONE_AVATAR_ORBIT_DOT_SCALE - side / 2;
      const top = box * (o.cy1 / 100) * TONE_AVATAR_ORBIT_DOT_SCALE - side / 2;
      return {
        position: "absolute",
        width: side,
        height: side,
        left,
        top,
        borderRadius: side / 2,
        backgroundColor: alphaOf(hue(), 0.55),
      };
    },
    /** Photo: covers the frame, 1pt border, clipped to the shape, micro opacity fade. */
    get photoStyle(): ViewStyle {
      const s = spec();
      return {
        position: "absolute",
        left: 0,
        top: 0,
        width: s.box,
        height: s.box,
        borderRadius: radius(),
        objectFit: "cover",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        ...transitionStyle(axis, "opacity", { durationMs: TONE_DURATIONS.micro ?? 110 }),
      } as ViewStyle;
    },
    /** Presence dot: circle inset or squircle overhanging 2pt, ringed in surface. */
    get statusDotStyle(): ViewStyle {
      const s = spec();
      const squircle = shape() === "squircle";
      const offset = squircle ? -2 : s.dotInset;
      return {
        position: "absolute",
        width: s.dot,
        height: s.dot,
        end: offset,
        bottom: offset,
        borderRadius: s.dot / 2,
        backgroundColor: statusColor() ?? toneColor("tone-ink-faint"),
        boxShadow: `0 0 0 ${TONE_AVATAR_STATUS_RING}px ${toneColor("tone-bg-surface")}`,
      };
    },
  };
}

export interface AvatarGroupLookOptions {
  readonly size?: Live<ToneAvatarGroupSize | undefined>;
  readonly shape?: Live<ToneAvatarShape | undefined>;
  readonly style?: Live<ViewStyle | undefined>;
}

export function avatarGroupLook(options: AvatarGroupLookOptions = {}) {
  const axis = useLookAxis();
  const sizeKey = () => resolveAvatarGroupSize(read(options.size));
  const spec = () => TONE_AVATAR_METRICS[sizeKey()];
  const shape = () => resolveAvatarShape(read(options.shape));
  const radius = () => {
    const s = spec();
    return shape() === "squircle" ? axis.metrics().radii[s.squircleRadiusKey] : s.box / 2;
  };
  const ring = () => `0 0 0 ${TONE_AVATAR_GROUP_RING}px ${toneColor("tone-bg-surface")}`;

  return {
    size: sizeKey,
    spec,
    shape,
    radius,
    /** Group row: overlapping items, start aligned, no wrap. */
    get rootStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        ...(read(options.style) ?? {}),
      };
    },
    /** Item wrapper: overlapping by 6pt after the first, ringed 2pt in surface. */
    itemStyle(index: number): ViewStyle {
      const s = spec();
      return {
        width: s.box,
        height: s.box,
        marginStart: index === 0 ? 0 : -TONE_AVATAR_GROUP_OVERLAP,
        borderRadius: radius(),
        boxShadow: ring(),
        ...transitionStyle(axis, "transform", { durationMs: TONE_DURATIONS.micro ?? 110 }),
      };
    },
    /** Hover lift: raises zIndex and travels up 2pt when motion is not reduced. */
    get itemHoverStyle(): ViewStyle {
      if (axis.motion.state().reduced) return {};
      return { zIndex: 10, transform: "translateY(-2px)" };
    },
    /** Overflow pill (`+N`): muted fill, hairline border, secondary ink, same overlap. */
    get overflowStyle(): ViewStyle {
      const s = spec();
      return {
        width: s.box,
        height: s.box,
        marginStart: -TONE_AVATAR_GROUP_OVERLAP,
        borderRadius: radius(),
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-muted"),
        boxShadow: ring(),
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get overflowTextStyle(): TextStyle {
      const fontSize = Math.max(12, axis.metrics().text[spec().fontSizeKey] ?? 12);
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: fontSize,
        color: toneColor("tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
      };
    },
  };
}

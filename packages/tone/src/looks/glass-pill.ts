/**
 * Glass pill look: `ToneGlassPill`, Tone UI's floating glass capsule (catalog
 * "Glass Pill" 玻璃胶囊, registry item `glass`).
 *
 * A `ToneGlassPill` is a `ToneGlass` with the `floating` tier, `pill`
 * corners and `interactive` glint/press feedback, wrapping a horizontal row
 * with 8pt gap and 14×6pt padding: an optional leading icon slot, a
 * single-line label, and an optional trailing badge — plain strings/numbers
 * become a pill chip on `tone-accent-soft` with `tone-accent-ink` text at the
 * 12pt `tone-text-xs` scale, medium weight, 6×2pt padding and pill corners;
 * any other node renders as given. The focus ring and a selected accent ring
 * (`0 0 0 1px tone-accent` around the surface, for e.g. a switcher capsule)
 * are supported the same way the interactive glass is.
 *
 * The pill keeps Tone's `inline-flex` sizing: it shrink-wraps its content and
 * sits at its container's start edge (`alignSelf: flex-start`), with
 * `flexDirection: row`, `alignItems: center`, and `flexWrap: nowrap` avoided —
 * the trailing badge never shrinks. `tier` / `media` / `clarity` / `glintMode`
 * pass through to the glass look so a pill can sit on photography (media
 * frosted, `clear` / `frosted` / `tinted` clarity) or in paper chrome.
 */
import { colorScheme } from "nsh";
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, read, toneColor, useLookAxis, type Live } from "./common";
import type { ToneGlassClarity } from "../finishes";
import { glassLook, type ToneGlassGlintMode, type ToneGlassTier } from "./glass";

export interface GlassPillLookOptions {
  interactive?: Live<boolean | undefined>;
  selected?: Live<boolean | undefined>;
  tier?: Live<ToneGlassTier | undefined>;
  media?: Live<boolean | undefined>;
  clarity?: Live<ToneGlassClarity | undefined>;
  glintMode?: Live<ToneGlassGlintMode | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Pill padding / gap / badge geometry (Tone `gap-2 px-3.5 py-1.5` + badge `px-1.5 py-0.5 text-xs`). */
export const GLASS_PILL_PAD_X = 14;
export const GLASS_PILL_PAD_Y = 6;
export const GLASS_PILL_GAP = 8;
export const GLASS_PILL_BADGE_PAD_X = 6;
export const GLASS_PILL_BADGE_PAD_Y = 2;
export const GLASS_PILL_BADGE_RADIUS = 9999;
export const GLASS_PILL_BADGE_FONT_SIZE = 12;
export const GLASS_PILL_BADGE_FONT_WEIGHT = 500;
/** Selected capsule ring width on the accent colour (`ring-1 ring-[var(--tone-accent)]`). */
export const GLASS_PILL_RING_WIDTH = 1;

/** Whether a badge value is the plain chip form (string or number) rather than a custom node. */
export function isGlassPillBadgeText(badge: unknown): badge is string | number {
  return typeof badge === "string" || typeof badge === "number";
}

/** Selected ring composed onto the glass shadow: `${shadow}, 0 0 0 1px ${accent}`. */
export function glassPillRingShadow(shadow: string | undefined, accent: string): string {
  return shadow ? `${shadow}, 0 0 0 ${GLASS_PILL_RING_WIDTH}px ${accent}` : `0 0 0 ${GLASS_PILL_RING_WIDTH}px ${accent}`;
}

/** Reactive glass-pill look (composes `glassLook` with the pill row and badge chip). */
export function glassPillLook(options: GlassPillLookOptions = {}) {
  const axis = useLookAxis();
  const glass = glassLook({
    tier: options.tier,
    media: () => read(options.media, false),
    rounded: () => "pill",
    interactive: () => read(options.interactive, false),
    glintMode: options.glintMode,
    clarity: options.clarity,
  });
  const selected = () => !!read(options.selected, false);
  const extra = () => read(options.style) ?? {};
  const accent = () => toneColor("tone-accent");

  return {
    glass,
    /** Root: floating glass with pill corners, row layout, 8pt gap, 14×6pt padding, shrink-wrapped to start. */
    rootStyle(pressed: boolean): ViewStyle {
      const base = glass.rootStyle(pressed);
      const shadow = typeof base.boxShadow === "string" ? base.boxShadow : undefined;
      return {
        ...base,
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: GLASS_PILL_GAP,
        paddingHorizontal: GLASS_PILL_PAD_X,
        paddingVertical: GLASS_PILL_PAD_Y,
        ...(selected() ? { boxShadow: glassPillRingShadow(shadow, accent()) } : {}),
        ...extra(),
      };
    },
    /** Keyboard focus halo (Tone double-ring focus shadow). */
    focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Leading icon slot: shrink-wrapped row so a glyph or status dot centers in the row. */
    iconSlotStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }),
    /** Label: single-line surface ink at the base text size. */
    labelStyle: (): TextStyle => ({
      fontSize: axis.metrics().uiFontSize,
      lineHeight: Math.round(axis.metrics().uiFontSize * 1.5),
      fontWeight: 500,
      color: toneColor("tone-ink"),
    }),
    /** Trailing badge chip: accent-soft pill, accent-ink text, 12pt / medium, 6×2pt padding, never shrinks. */
    badgeStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      alignSelf: "center",
      borderRadius: GLASS_PILL_BADGE_RADIUS,
      paddingHorizontal: GLASS_PILL_BADGE_PAD_X,
      paddingVertical: GLASS_PILL_BADGE_PAD_Y,
      backgroundColor: toneColor("tone-accent-soft"),
    }),
    badgeTextStyle: (): TextStyle => ({
      fontSize: axis.metrics().text.xs ?? GLASS_PILL_BADGE_FONT_SIZE,
      lineHeight: GLASS_PILL_BADGE_FONT_SIZE,
      fontWeight: GLASS_PILL_BADGE_FONT_WEIGHT,
      color: toneColor("tone-accent-ink"),
    }),
    /** Custom trailing badge slot: shrink-wrapped row at centre. */
    badgeSlotStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      flexShrink: 0,
    }),
    /** Accent ring colour (for tests / docs). */
    get accent(): string {
      return accent();
    },
    /** Surface ink (for tests / docs). */
    get ink(): string {
      return toneColor("tone-ink");
    },
    /** Resolved dark flag (for tests / docs). */
    get dark(): boolean {
      return colorScheme() === "dark";
    },
  };
}

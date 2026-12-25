/**
 * Morph card look: Tone's `ToneMorphCard` — a `.tone-card` trigger that
 * expands into a centered floating dialog with shared bounds.
 *
 * Trigger: card fill, 1pt border, 16pt continuous corners, card padding,
 * shadowCard; hover edge + shadowSm (control 160ms), 0.99 press scale, focus
 * ring; 14pt/600 ink title (single line), 13pt mono tabular muted meta 2pt
 * under it; summary 14pt muted, 10pt under the header; trailing badge.
 * Panel: floating paper (`tone-bg-popover`, 1pt border, 22pt continuous
 * corners, shadowPopover), max width 384/448/512/576 by `maxWidth`, 16pt
 * viewport gutter; header 24/20/16pt padding with 15pt/600 title + 13pt mono
 * meta and trailing badge + 28pt ghost close button; 1pt bottom hairline;
 * detail 24/16pt padding, 14pt secondary.
 *
 * Motion: full motion with an aspect ratio within 1.25x moves the card into
 * the panel with `sharedBounds` on the gentle spring (320/34/1); aspect
 * divergence beyond 1.25x switches to a non-distorting clip/scale morph
 * (0.96 → 1 enter over 220ms, 0.97 exit over 110ms). The scrim fades over
 * pageEnter (180ms) / pageExit (120ms) and detail content enters from 6pt
 * below after a 40ms stagger. Reduced motion uses a 120ms opacity fade only;
 * instant motion cuts.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS, TONE_EASINGS, TONE_PRESS_SCALE, TONE_SPRING_METRICS } from "../motion";
import { buttonLook } from "./button";
import {
  focusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { isChineseLocale } from "./mobile-search-bar";

const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const RTL_BASE_LANGS = new Set(["ar", "he", "iw", "fa", "ur", "ps", "sd", "ug", "yi"]);

export type ToneMorphCardMaxWidth = "sm" | "md" | "lg" | "xl";
export type ToneMorphCardMode = "layout" | "clip";
export type ToneMorphCardPhase = "closed" | "pre" | "open" | "closing";

export interface MorphCardRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ToneMorphCardLookOptions {
  maxWidth?: Live<ToneMorphCardMaxWidth | undefined>;
  locale?: Live<string | undefined>;
  rtl?: Live<boolean | undefined>;
  /** Extra style merged over the root wrapper. */
  style?: Live<ViewStyle | undefined>;
}

/** Expanded panel max widths (Tone's `max-w-sm/md/lg/xl`). */
export const MORPH_CARD_WIDTH_PX: Record<ToneMorphCardMaxWidth, number> = {
  sm: 384,
  md: 448,
  lg: 512,
  xl: 576,
};

/** Aspect-ratio divergence above which the shared-bounds morph switches to the clip/scale guardrail. */
export const MORPH_CARD_MAX_ASPECT_DELTA = 1.25;
/** Viewport gutter around the panel (Tone's modal scrim `p-4`). */
export const MORPH_CARD_SCRIM_PADDING = 16;
/** Minimum viewport width used when estimating the expanded target. */
export const MORPH_CARD_MIN_VIEWPORT_WIDTH = 320;
/** Expanded dialog height cap as a fraction of the viewport (Tone 0.72). */
export const MORPH_CARD_MAX_HEIGHT_RATIO = 0.72;
/** Minimum estimated expanded height used by the aspect guardrail. */
export const MORPH_CARD_MIN_TARGET_HEIGHT = 320;
/** Expected growth factor of the expanded height over the source card. */
export const MORPH_CARD_TARGET_GROWTH = 1.45;
/** Source cards smaller than this skip the aspect ratio guardrail. */
export const MORPH_CARD_MIN_SOURCE_WIDTH = 80;
export const MORPH_CARD_MIN_SOURCE_HEIGHT = 40;
/** Clip/scale guardrail entry scale (0.96 → 1) and exit scale (1 → 0.97). */
export const MORPH_CARD_CLIP_ENTER_SCALE = 0.96;
export const MORPH_CARD_CLIP_EXIT_SCALE = 0.97;
/** Detail content travel on enter / exit in clip mode. */
export const MORPH_CARD_DETAIL_ENTER_OFFSET = 6;
export const MORPH_CARD_DETAIL_EXIT_OFFSET = 4;
/** Detail enter delay (Tone stagger base 40ms). */
export const MORPH_CARD_STAGGER_MS = 40;
/** One painted frame between the source clone and the panel so `sharedBounds` pairs. */
export const MORPH_CARD_ENTER_PHASE_MS = 16;
/** Gentle settling spring (Tone spring gentle: 320/34/1) for the shared-bounds morph. */
export const MORPH_CARD_GENTLE_SPRING = { type: "spring", stiffness: 320, damping: 34, mass: 1 } as const;
/** Gentle spring settle window (rounded 370ms). */
export const MORPH_CARD_SPRING_SETTLE_MS = TONE_SPRING_METRICS.gentle?.roundedSettleMs ?? 370;
/** Clip/fade exit window (page exit 120ms). */
export const MORPH_CARD_EXIT_MS = TONE_DURATIONS.pageExit ?? 120;
/** Reduced-motion fade window (Tone reduced transition 120ms). */
export const MORPH_CARD_REDUCED_MS = 120;
/** Press scale for the trigger card (Tone 0.99). */
export const MORPH_CARD_PRESS_SCALE = TONE_PRESS_SCALE.card ?? 0.99;

export function resolveMorphCardMaxWidth(maxWidth?: string): ToneMorphCardMaxWidth {
  return maxWidth === "sm" || maxWidth === "md" || maxWidth === "lg" || maxWidth === "xl"
    ? maxWidth
    : "md";
}

export function resolveMorphCardWidth(maxWidth?: string): number {
  return MORPH_CARD_WIDTH_PX[resolveMorphCardMaxWidth(maxWidth)];
}

export function resolveMorphCardCloseLabel(locale?: string): string {
  return isChineseLocale(locale) ? "关闭" : "Close";
}

/**
 * Which morph the guardrail picks for these source and viewport dimensions:
 * `"layout"` (shared bounds) when source/target aspect ratios stay within
 * 1.25x (and the source is at least 80×40pt), otherwise `"clip"` (scale +
 * clip fallback, or the reduced-mode fade, without distorting content).
 */
export function resolveMorphCardMode(
  sourceWidth: number,
  sourceHeight: number,
  viewportWidth: number,
  viewportHeight: number,
  maxWidth?: ToneMorphCardMaxWidth,
): ToneMorphCardMode {
  if (
    !Number.isFinite(sourceWidth) ||
    !Number.isFinite(sourceHeight) ||
    sourceWidth < MORPH_CARD_MIN_SOURCE_WIDTH ||
    sourceHeight < MORPH_CARD_MIN_SOURCE_HEIGHT
  ) {
    return "layout";
  }
  const viewportW = Math.max(
    MORPH_CARD_MIN_VIEWPORT_WIDTH,
    (Number.isFinite(viewportWidth) ? viewportWidth : 0) - MORPH_CARD_SCRIM_PADDING * 2,
  );
  const targetW = Math.min(viewportW, resolveMorphCardWidth(maxWidth));
  const viewportH = Number.isFinite(viewportHeight) && viewportHeight > 0 ? viewportHeight : 0;
  const targetH = Math.min(
    viewportH * MORPH_CARD_MAX_HEIGHT_RATIO,
    Math.max(sourceHeight * MORPH_CARD_TARGET_GROWTH, MORPH_CARD_MIN_TARGET_HEIGHT),
  );
  const srcRatio = sourceWidth / Math.max(1, sourceHeight);
  const dstRatio = targetW / Math.max(1, targetH);
  const delta = Math.max(
    srcRatio / Math.max(1e-6, dstRatio),
    dstRatio / Math.max(1e-6, srcRatio),
  );
  return delta > MORPH_CARD_MAX_ASPECT_DELTA ? "clip" : "layout";
}

export function morphCardLook(options: ToneMorphCardLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const closeBtn = buttonLook("ghost", { size: "icon-sm" });
  const maxWidth = () => resolveMorphCardMaxWidth(read(options.maxWidth));
  const maxWidthPx = () => MORPH_CARD_WIDTH_PX[maxWidth()];
  const locale = () => String(read(options.locale) ?? "");
  const rtl = () => {
    const explicit = read(options.rtl);
    if (explicit !== undefined) return explicit;
    const base = locale().trim().toLowerCase().split(/[-_]/)[0] ?? "";
    return RTL_BASE_LANGS.has(base);
  };
  const motionState = () => axis.motion.state();
  const reduced = () => motionState().reduced;
  const instant = () => motionState().instant;
  const sharedMotion = () => !reduced();
  const direction = (): "rtl" | "ltr" => (rtl() ? "rtl" : "ltr");

  const cardStyle = (): ViewStyle => {
    const metrics = m();
    return {
      backgroundColor: toneColor("tone-bg-card"),
      borderColor: toneColor("tone-border"),
      borderWidth: 1,
      borderRadius: metrics.radii.lg,
      borderCurve: "continuous",
      padding: metrics.cardP,
      gap: 10,
      direction: direction(),
      boxShadow: toneFinishes().elevation.shadowCard,
    };
  };

  const panelStyle = (): ViewStyle => {
    const metrics = m();
    return {
      backgroundColor: toneColor("tone-bg-popover"),
      borderColor: toneColor("tone-border"),
      borderWidth: 1,
      borderRadius: metrics.radii.xl,
      borderCurve: "continuous",
      width: "100%",
      maxWidth: maxWidthPx(),
      overflow: "hidden",
      direction: direction(),
      boxShadow: toneFinishes().elevation.shadowPopover,
    };
  };

  const scrimBase = (): ViewStyle => ({
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: toneColor("tone-scrim"),
  });

  const titleBase = (expanded: boolean): TextStyle => {
    const metrics = m();
    const size = expanded ? metrics.text.base : metrics.text.caption;
    return {
      fontSize: size,
      fontWeight: 600,
      lineHeight: size * metrics.leadingBody,
      color: toneColor("tone-ink"),
      textAlign: "start",
      ...(expanded ? {} : { numberOfLines: 1 }),
    } as TextStyle;
  };

  const metaBase = (expanded: boolean): TextStyle => {
    const metrics = m();
    const size = metrics.text.sm;
    return {
      fontSize: size,
      fontFamily: MONO_FONT,
      fontVariant: ["tabular-nums"],
      lineHeight: size * metrics.leadingBody,
      color: toneColor("tone-ink-muted"),
      textAlign: "start",
      ...(expanded ? {} : { numberOfLines: 1 }),
    } as TextStyle;
  };

  return {
    get maxWidth(): ToneMorphCardMaxWidth {
      return maxWidth();
    },
    get maxWidthPx(): number {
      return maxWidthPx();
    },
    get isZh(): boolean {
      return isChineseLocale(locale());
    },
    get rtl(): boolean {
      return rtl();
    },
    get isRtl(): boolean {
      return rtl();
    },
    get closeLabel(): string {
      return resolveMorphCardCloseLabel(locale());
    },
    get motionState() {
      return motionState();
    },
    /** True under reduced or instant motion (no shared-bounds spring). */
    get reduced(): boolean {
      return reduced();
    },
    get instant(): boolean {
      return instant();
    },
    /** Whether the shared-bounds morph runs (full motion). */
    get sharedMotion(): boolean {
      return sharedMotion();
    },
    /** Root wrapper: min-width 0, direction, extra style. */
    get rootStyle(): ViewStyle {
      return {
        minWidth: 0,
        direction: direction(),
        ...(read(options.style) ?? {}),
      } as ViewStyle;
    },
    /** Trigger card surface. */
    get cardStyle(): ViewStyle {
      return cardStyle();
    },
    /** Invisible open placeholder: preserves the trigger's layout height. */
    get placeholderStyle(): ViewStyle {
      return { ...cardStyle(), opacity: 0, pointerEvents: "none" };
    },
    /** Hover edge + smaller shadow on the trigger card. */
    get triggerHoverStyle(): ViewStyle {
      return {
        borderColor: toneColor("tone-border-hover"),
        boxShadow: toneFinishes().elevation.shadowSm,
        ...transitionStyle(axis, "transform, border-color, box-shadow", {
          durationMs: TONE_DURATIONS.control ?? 160,
          easing: "out",
        }),
      };
    },
    /** 0.99 press scale under full motion. */
    get triggerActiveStyle(): ViewStyle | undefined {
      return reduced() ? undefined : { scale: MORPH_CARD_PRESS_SCALE };
    },
    get triggerFocusVisibleStyle(): ViewStyle {
      return {
        boxShadow: `${toneFinishes().elevation.shadowCard}, ${focusRing()}`,
      };
    },
    /** Trigger header row: title/meta stack + badge, 8pt gap, top aligned. */
    get cardHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    /** Title + meta stack (2pt gap); also used in the panel. */
    get infoStackStyle(): ViewStyle {
      return { minWidth: 0, flexGrow: 1, flexShrink: 1, gap: 2 };
    },
    get titleStyle(): TextStyle {
      return titleBase(false);
    },
    get metaStyle(): TextStyle {
      return metaBase(false);
    },
    get summaryStyle(): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.caption,
        lineHeight: metrics.text.caption * metrics.leadingBody,
        color: toneColor("tone-ink-muted"),
        textAlign: "start",
      } as TextStyle;
    },
    get summaryWrapStyle(): ViewStyle {
      return { minWidth: 0 };
    },
    get trailingStyle(): ViewStyle {
      return { flexShrink: 0, flexDirection: "row", alignItems: "center", gap: 8 };
    },
    get badgeTextStyle(): TextStyle {
      const metrics = m();
      const size = metrics.text.sm;
      return {
        fontSize: size,
        fontWeight: 500,
        lineHeight: size * metrics.leadingBody,
        color: toneColor("tone-ink-secondary"),
      } as TextStyle;
    },
    /** Dialog popup host: fills the root so the layer can center and anchor clones. */
    get dialogStyle(): ViewStyle {
      return { flex: 1 } as ViewStyle;
    },
    /** Full-window modal layer inside the Dialog popup. */
    get layerStyle(): ViewStyle {
      return {
        flex: 1,
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
        padding: MORPH_CARD_SCRIM_PADDING,
      } as ViewStyle;
    },
    get scrimStyle(): ViewStyle {
      return scrimBase();
    },
    /** Scrim opacity transition by phase (page enter 180ms out, exit 120ms exit; reduced 120ms). */
    scrimMotionStyle(phase: ToneMorphCardPhase): ViewStyle {
      if (phase === "closed") return {};
      const state = motionState();
      const exit = phase === "closing";
      const duration = state.instant
        ? 0
        : exit
          ? (TONE_DURATIONS.pageExit ?? 120)
          : state.reduced
            ? MORPH_CARD_REDUCED_MS
            : (TONE_DURATIONS.pageEnter ?? 180);
      return {
        opacity: phase === "open" ? 1 : 0,
        transitionProperty: "opacity",
        transitionDuration: duration,
        transitionTimingFunction: state.instant
          ? "linear"
          : state.reduced
            ? TONE_EASINGS.out!.css
            : exit
              ? TONE_EASINGS.exit!.css
              : TONE_EASINGS.out!.css,
      } as ViewStyle;
    },
    /** Panel surface: floating paper, 22pt corners, shadowPopover, 100% / maxWidth. */
    get panelStyle(): ViewStyle {
      return panelStyle();
    },
    /** Panel enter/exit motion for clip mode and reduced/instant fades (empty when shared bounds glide). */
    panelMotionStyle(phase: ToneMorphCardPhase, shared: boolean): ViewStyle {
      if (phase === "closed") return {};
      const state = motionState();
      if (shared && !state.reduced) return {};
      if (state.instant) return { opacity: phase === "open" ? 1 : 0 } as ViewStyle;
      if (state.reduced) {
        return {
          opacity: phase === "open" ? 1 : 0,
          transitionProperty: "opacity",
          transitionDuration: MORPH_CARD_REDUCED_MS,
          transitionTimingFunction: TONE_EASINGS.out!.css,
        } as ViewStyle;
      }
      const exit = phase === "closing";
      const scale =
        phase === "pre"
          ? MORPH_CARD_CLIP_ENTER_SCALE
          : exit
            ? MORPH_CARD_CLIP_EXIT_SCALE
            : 1;
      return {
        opacity: phase === "open" ? 1 : 0,
        transform: `scale(${scale})`,
        transitionProperty: "opacity, transform",
        transitionDuration: exit ? (TONE_DURATIONS.micro ?? 110) : (TONE_DURATIONS.surface ?? 220),
        transitionTimingFunction: exit ? TONE_EASINGS.exit!.css : TONE_EASINGS.out!.css,
      } as ViewStyle;
    },
    /** Panel header: 24pt sides, 20pt top, 16pt bottom, 1pt hairline, 12pt gap. */
    get panelHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 12,
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderColor: toneColor("tone-border"),
      };
    },
    get panelTitleStyle(): TextStyle {
      return titleBase(true);
    },
    get panelMetaStyle(): TextStyle {
      return metaBase(true);
    },
    get panelTrailingStyle(): ViewStyle {
      return { flexShrink: 0, flexDirection: "row", alignItems: "center", gap: 8 };
    },
    /** Detail wrapper: 24pt sides, 16pt top/bottom. */
    get detailStyle(): ViewStyle {
      return {
        paddingHorizontal: 24,
        paddingVertical: 16,
        minWidth: 0,
      };
    },
    get detailTextStyle(): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.caption,
        lineHeight: metrics.text.caption * metrics.leadingBody,
        color: toneColor("tone-ink-secondary"),
        textAlign: "start",
      } as TextStyle;
    },
    /** Detail enter (6pt rise after 40ms delay) and exit (4pt drop) for clip/reduced modes. */
    detailMotionStyle(phase: ToneMorphCardPhase, shared: boolean): ViewStyle {
      if (phase === "closed") return {};
      const state = motionState();
      if (shared && !state.reduced) return {};
      if (state.instant) return { opacity: phase === "open" ? 1 : 0 } as ViewStyle;
      if (state.reduced) {
        return {
          opacity: phase === "open" ? 1 : 0,
          transitionProperty: "opacity",
          transitionDuration: MORPH_CARD_REDUCED_MS,
          transitionTimingFunction: TONE_EASINGS.out!.css,
        } as ViewStyle;
      }
      const exit = phase === "closing";
      const offset = exit
        ? MORPH_CARD_DETAIL_EXIT_OFFSET
        : phase === "pre"
          ? MORPH_CARD_DETAIL_ENTER_OFFSET
          : 0;
      return {
        opacity: phase === "open" ? 1 : 0,
        transform: `translateY(${offset}px)`,
        transitionProperty: "opacity, transform",
        transitionDuration: exit ? (TONE_DURATIONS.micro ?? 110) : (TONE_DURATIONS.control ?? 160),
        transitionTimingFunction: exit ? TONE_EASINGS.exit!.css : TONE_EASINGS.out!.css,
        ...(exit || phase === "pre" ? {} : { transitionDelay: MORPH_CARD_STAGGER_MS }),
      } as ViewStyle;
    },
    /** Source clone inside the dialog, at the trigger's measured window rect. */
    sourceStyle(rect: MorphCardRect): ViewStyle {
      return {
        ...cardStyle(),
        position: "absolute",
        left: rect.x,
        top: rect.y,
        width: rect.width,
        height: rect.height,
        overflow: "hidden",
      } as ViewStyle;
    },
    /** Ghost icon-sm close button surface (28×28, 6pt corners, focus ring). */
    get closeButtonStyle(): ViewStyle {
      return closeBtn.style;
    },
    get closeHoverStyle(): ViewStyle | undefined {
      return closeBtn.hoverStyle;
    },
    get closeActiveStyle(): ViewStyle | undefined {
      return closeBtn.activeStyle;
    },
    get closeFocusVisibleStyle(): ViewStyle {
      return closeBtn.focusVisibleStyle;
    },
    get closeHitSlop(): number | undefined {
      return closeBtn.hitSlop;
    },
    get closeGlyphSize(): number {
      return 14;
    },
    get closeGlyphTint(): string {
      return toneColor("tone-ink-secondary");
    },
  };
}

/**
 * Split pane look: `ToneSplitPane` (catalog "Split Pane" 可拖拽分栏, registry
 * item `patterns`, source module `patterns.tsx`).
 *
 * Tone's resizable multi-pane workbench frame: a `surface` panel with 1pt
 * `tone-border` edge, `radii.xl` (22pt) continuous corners and clipped
 * contents holding two or three panes separated by 1pt `tone-border` hairline
 * dividers. Each divider carries an opaque paper handle pill (14×28pt on a
 * horizontal divider, 28×14pt on a vertical one, pill corners, 1pt
 * `tone-border`, `shadowXs`) with a 2-bar grip glyph drawn as Views, a 12pt
 * hit area for dragging (via `PanResponder`), double-press reset, keyboard
 * stepping (`ArrowLeft` / `ArrowRight` horizontal, `ArrowUp` / `ArrowDown`
 * vertical, `Home` / `End`), a `role="adjustable"` slider value and an
 * optional 20×20 collapse button near the divider's top. A collapsed pane
 * shows a floating paper restore pill (`surface`, 1pt `tone-border`,
 * `shadowSm`, pill corners) at the matching corner / edge. Pane widths are
 * percentages of the container: first = `ratio`, third = `thirdRatio`, the
 * remaining pane takes the rest; below `stackBelow` container width the
 * horizontal layout stacks vertically. Panes keep their `minFirstPx` /
 * `minSecondPx` / `minThirdPx` minimums.
 *
 * NSH deviations (documented in the future `docs-site` API page): `storageKey`
 * is accepted for Tone parity but NSH has no `localStorage`, so ratios are
 * not persisted across reloads; the glass restore pill is an opaque paper pill
 * (no backdrop blur); no haptic feedback; the handle grip is drawn with Views
 * because the Tone icon subset has no grip glyphs.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";

export type ToneSplitPaneCollapsed = "first" | "second" | "third" | null;
export type ToneSplitPaneDirection = "horizontal" | "vertical";
export type ToneSplitPaneCollapsible = boolean | "first" | "second" | "both";

/** Default 2-pane first ratio (Tone `0.42`). */
export const SPLIT_PANE_DEFAULT_RATIO = 0.42;
/** Default 3-pane first ratio (Tone `0.24`). */
export const SPLIT_PANE_DEFAULT_RATIO_THREE = 0.24;
/** Default third-pane ratio (Tone `0.26`). */
export const SPLIT_PANE_DEFAULT_THIRD_RATIO = 0.26;
/** Container width below which a horizontal split stacks vertically (Tone `stackBelow = 600`). */
export const SPLIT_PANE_STACK_BELOW = 600;
/** Minimum ratios and bounds. */
export const SPLIT_PANE_MIN_RATIO = 0.1;
export const SPLIT_PANE_MAX_RATIO = 0.9;
export const SPLIT_PANE_MAX_RATIO_WITH_THIRD_BASE = 0.85;
export const SPLIT_PANE_MIN_THIRD_RATIO = 0.12;
export const SPLIT_PANE_MAX_THIRD_RATIO = 0.45;
export const SPLIT_PANE_MIN_THIRD_MAX = 0.15;
export const SPLIT_PANE_MAX_THIRD_BASE = 0.85;
/** Pane minimum pixel sizes. */
export const SPLIT_PANE_MIN_FIRST_PX = 150;
export const SPLIT_PANE_MIN_SECOND_PX = 150;
export const SPLIT_PANE_MIN_THIRD_PX = 160;
/** Keyboard step (`±0.02` of the container). */
export const SPLIT_PANE_KEY_STEP = 0.02;
/** Divider hairline thickness (Tone `w-px` / `h-px`). */
export const SPLIT_PANE_DIVIDER_WIDTH = 1;
/** Divider hit area width along the drag axis (Tone `-left-1.5 -right-1.5` around the 1pt line = 12pt). */
export const SPLIT_PANE_DIVIDER_HIT = 12;
/** Handle pill dimensions: horizontal divider handle is 14×28pt, vertical 28×14pt. */
export const SPLIT_PANE_HANDLE_WIDTH = 14;
export const SPLIT_PANE_HANDLE_HEIGHT = 28;
/** Handle grip bars: two 1.5×6pt bars separated by 2pt. */
export const SPLIT_PANE_GRIP_BAR_WIDTH = 1.5;
export const SPLIT_PANE_GRIP_BAR_HEIGHT = 6;
export const SPLIT_PANE_GRIP_GAP = 2;
/** Collapse button size (Tone `h-5 w-5`). */
export const SPLIT_PANE_COLLAPSE_BUTTON_SIZE = 20;
/** Collapse button offset from the container's top edge (Tone `top-2`). */
export const SPLIT_PANE_COLLAPSE_BUTTON_OFFSET = 8;
/** Floating restore pill: 28pt height, 12pt horizontal padding. */
export const SPLIT_PANE_RESTORE_HEIGHT = 28;
export const SPLIT_PANE_RESTORE_PAD_X = 12;
export const SPLIT_PANE_RESTORE_OFFSET = 12;
/** Pill radius token (9999). */
export const SPLIT_PANE_PILL_RADIUS = 9999;

export interface SplitPaneLookOptions {
  direction?: Live<ToneSplitPaneDirection | undefined>;
  /** Extra style merged over the root frame. */
  style?: Live<ViewStyle | undefined>;
}

/** Copy resolved per locale (`zh*` → Chinese, else English). */
export interface ToneSplitPaneLabels {
  resize: string;
  collapseFirst: string;
  restoreFirst: string;
  collapseTrailing: string;
  restoreTrailing: string;
  showLeft: string;
  showRight: string;
  showInspector: string;
}

/** Locale-resolved copy for the split pane (`zh*` → Chinese, else English). */
export function resolveSplitPaneLabels(locale?: string | null): ToneSplitPaneLabels {
  if (isChineseLocale(locale ?? "en")) {
    return {
      resize: "调整分栏宽度",
      collapseFirst: "折叠左侧面板",
      restoreFirst: "展开左侧面板",
      collapseTrailing: "折叠右侧面板",
      restoreTrailing: "展开右侧面板",
      showLeft: "展开左侧栏",
      showRight: "展开右侧栏",
      showInspector: "展开右侧栏",
    };
  }
  return {
    resize: "Resize split pane",
    collapseFirst: "Collapse first pane",
    restoreFirst: "Restore first pane",
    collapseTrailing: "Collapse trailing pane",
    restoreTrailing: "Restore trailing pane",
    showLeft: "Show left pane",
    showRight: "Show right pane",
    showInspector: "Show inspector",
  };
}

/** The maximum first-pane ratio given the trailing ratio and pane count. */
export function splitPaneMaxFirstRatio(thirdRatio: number, hasThird: boolean): number {
  if (!hasThird) return SPLIT_PANE_MAX_RATIO;
  return Math.max(0.2, SPLIT_PANE_MAX_RATIO_WITH_THIRD_BASE - thirdRatio);
}

/** The maximum third-pane ratio given the current first ratio. */
export function splitPaneMaxThirdRatio(firstRatio: number): number {
  return Math.max(SPLIT_PANE_MIN_THIRD_MAX, SPLIT_PANE_MAX_THIRD_BASE - firstRatio);
}

/**
 * Clamp a first-pane ratio to `0.1 .. maxR1` (`maxR1 = 0.9` for 2 panes,
 * `max(0.2, 0.85 - thirdRatio)` with a third pane); non-finite falls back to
 * the midpoint of the bounds.
 */
export function clampSplitPaneRatio(
  value: number,
  options: { hasThird?: boolean; thirdRatio?: number } = {}
): number {
  const thirdRatio = options.thirdRatio ?? SPLIT_PANE_DEFAULT_THIRD_RATIO;
  const maxR1 = splitPaneMaxFirstRatio(thirdRatio, !!options.hasThird);
  if (!Number.isFinite(value)) return Math.round(((SPLIT_PANE_MIN_RATIO + maxR1) / 2) * 1000) / 1000;
  return Math.round(Math.max(SPLIT_PANE_MIN_RATIO, Math.min(maxR1, value)) * 1000) / 1000;
}

/** Clamp a third-pane ratio to `0.12 .. max(0.15, 0.85 - firstRatio)`. */
export function clampSplitPaneThirdRatio(value: number, firstRatio: number): number {
  const maxR3 = splitPaneMaxThirdRatio(firstRatio);
  if (!Number.isFinite(value)) return Math.round(((SPLIT_PANE_MIN_THIRD_RATIO + maxR3) / 2) * 1000) / 1000;
  return Math.round(Math.max(SPLIT_PANE_MIN_THIRD_RATIO, Math.min(maxR3, value)) * 1000) / 1000;
}

/** Resolve the initial first ratio: `defaultRatio ?? (hasThird ? 0.24 : 0.42)`. */
export function resolveSplitPaneDefaultRatio(defaultRatio?: number, hasThird = false): number {
  return defaultRatio ?? (hasThird ? SPLIT_PANE_DEFAULT_RATIO_THREE : SPLIT_PANE_DEFAULT_RATIO);
}

/** Percent string for a pane width/height: one decimal, e.g. `"42.3%"`. */
export function formatSplitPanePct(value: number): `${number}%` {
  const rounded = Math.round(Math.max(0, Math.min(100, value)) * 10) / 10;
  return `${rounded}%`;
}

export interface SplitPaneWidths {
  first: `${number}%`;
  second: `${number}%`;
  third: `${number}%`;
  firstPct: number;
  secondPct: number;
  thirdPct: number;
}

/**
 * Resolve the pane percentage sizes (Tone's `firstPct` / `thirdPct` /
 * `secondPct` logic): collapsed panes take 0 (or the first takes 100 for a
 * collapsed second in a 2-pane split), the second takes the remainder.
 */
export function resolveSplitPaneWidths(options: {
  ratio: number;
  thirdRatio: number;
  hasThird?: boolean;
  collapsed?: ToneSplitPaneCollapsed;
}): SplitPaneWidths {
  const hasThird = !!options.hasThird;
  const collapsed = options.collapsed ?? null;
  const firstPct =
    collapsed === "first"
      ? 0
      : !hasThird && collapsed === "second"
        ? 100
        : Math.round(options.ratio * 1000) / 10;
  const thirdPct = !hasThird ? 0 : collapsed === "third" ? 0 : Math.round(options.thirdRatio * 1000) / 10;
  const secondPct = Math.max(0, Math.round((100 - firstPct - thirdPct) * 10) / 10);
  return {
    firstPct,
    secondPct,
    thirdPct,
    first: formatSplitPanePct(firstPct),
    second: formatSplitPanePct(secondPct),
    third: formatSplitPanePct(thirdPct),
  };
}

/**
 * The ratio change for a keyboard key on a focused divider (`ArrowLeft` /
 * `ArrowRight` horizontal, `ArrowUp` / `ArrowDown` vertical, `Home` / `End`),
 * clamped; `null` for other keys.
 */
export function splitPaneStepForKey(
  key: string,
  direction: ToneSplitPaneDirection,
  currentRatio: number,
  options: { hasThird?: boolean; thirdRatio?: number; step?: number } = {}
): number | null {
  const step = options.step ?? SPLIT_PANE_KEY_STEP;
  const back = direction === "vertical" ? "ArrowUp" : "ArrowLeft";
  const forward = direction === "vertical" ? "ArrowDown" : "ArrowRight";
  const hasThird = !!options.hasThird;
  const thirdRatio = options.thirdRatio ?? SPLIT_PANE_DEFAULT_THIRD_RATIO;
  if (key === back) {
    return clampSplitPaneRatio(currentRatio - step, { hasThird, thirdRatio });
  }
  if (key === forward) {
    return clampSplitPaneRatio(currentRatio + step, { hasThird, thirdRatio });
  }
  if (key === "Home") {
    return SPLIT_PANE_MIN_RATIO;
  }
  if (key === "End") {
    return splitPaneMaxFirstRatio(thirdRatio, hasThird);
  }
  return null;
}

/**
 * The third-axis keyboard change (`Arrow` along the axis) for the trailing
 * divider; `null` for other keys or when there is no third pane.
 */
export function splitPaneThirdStepForKey(
  key: string,
  direction: ToneSplitPaneDirection,
  thirdRatio: number,
  firstRatio: number,
  step = SPLIT_PANE_KEY_STEP
): number | null {
  const back = direction === "vertical" ? "ArrowUp" : "ArrowLeft";
  const forward = direction === "vertical" ? "ArrowDown" : "ArrowRight";
  if (key === back) return clampSplitPaneThirdRatio(thirdRatio - step, firstRatio);
  if (key === forward) return clampSplitPaneThirdRatio(thirdRatio + step, firstRatio);
  if (key === "Home") return SPLIT_PANE_MIN_THIRD_RATIO;
  if (key === "End") return splitPaneMaxThirdRatio(firstRatio);
  return null;
}

/** Whether the first pane can collapse given `collapsible`. */
export function canCollapseSplitPaneFirst(collapsible?: ToneSplitPaneCollapsible): boolean {
  return collapsible === true || collapsible === "first" || collapsible === "both";
}

/** Whether the trailing pane can collapse given `collapsible` (Tone: `true` / `"both"` / `"second"`). */
export function canCollapseSplitPaneTrailing(
  collapsible?: ToneSplitPaneCollapsible,
  hasThird?: boolean,
  which?: "second" | "third"
): boolean {
  if (!hasThird) {
    return collapsible === "second" || collapsible === "both";
  }
  if (which === "second") return collapsible === "second" || collapsible === "both";
  return collapsible === true || collapsible === "both" || collapsible === "second";
}

/** Effective stack direction: a horizontal split switches to vertical when the container is narrower than `stackBelow`. */
export function resolveSplitPaneDirection(
  direction: ToneSplitPaneDirection,
  containerWidth: number,
  stackBelow: number
): ToneSplitPaneDirection {
  if (direction !== "horizontal") return direction;
  return containerWidth > 0 && containerWidth < stackBelow ? "vertical" : "horizontal";
}

/** Whether the panes should sit along the horizontal axis (row) vs vertical (column). */
export function splitPaneIsHorizontal(direction: ToneSplitPaneDirection): boolean {
  return direction !== "vertical";
}

/** Resolve the floating restore pill label for a collapsed state. */
export function resolveSplitPaneRestoreLabel(
  collapsed: ToneSplitPaneCollapsed,
  labels: ToneSplitPaneLabels,
  overrides: { firstLabel?: string; secondLabel?: string; thirdLabel?: string } = {}
): string {
  if (collapsed === "first") return overrides.firstLabel ?? labels.showLeft;
  if (collapsed === "third") return overrides.thirdLabel ?? labels.showInspector;
  return overrides.secondLabel ?? labels.showRight;
}

export function splitPaneLook(options: SplitPaneLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const direction = () => (read(options.direction, "horizontal") ?? "horizontal") as ToneSplitPaneDirection;
  const isHorizontal = () => splitPaneIsHorizontal(direction());
  return {
    axis,
    /** Root frame: row or column, 1pt border, radii.xl continuous corners, surface fill, clipped. */
    get rootStyle(): ViewStyle {
      return {
        position: "relative",
        flexDirection: isHorizontal() ? "row" : "column",
        width: "100%",
        flexGrow: 1,
        minHeight: 0,
        minWidth: 0,
        overflow: "hidden",
        borderRadius: m().radii.xl,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        ...(read(options.style) ?? {}),
      } as ViewStyle;
    },
    /** A pane: no shrink, percentage size applied by the component, overflow clipped. */
    paneStyle(size: `${number}%`, minPx: number, extra?: ViewStyle): ViewStyle {
      const horiz = isHorizontal();
      return {
        ...(horiz
          ? { width: size as ViewStyle["width"], minWidth: minPx, minHeight: 0 }
          : { height: size as ViewStyle["height"], minHeight: minPx, minWidth: 0 }),
        flexShrink: 0,
        overflow: "hidden",
        ...(extra ?? {}),
      } as ViewStyle;
    },
    /** Divider line: 1pt `tone-border` stretched across the cross axis, centred handle. */
    get dividerStyle(): ViewStyle {
      const horiz = isHorizontal();
      return {
        position: "relative",
        zIndex: 10,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: toneColor("tone-border"),
        cursor: horiz ? "col-resize" : "row-resize",
        ...(horiz
          ? { width: SPLIT_PANE_DIVIDER_WIDTH, alignSelf: "stretch" }
          : { height: SPLIT_PANE_DIVIDER_WIDTH, alignSelf: "stretch" }),
        overflow: "visible",
      } as ViewStyle;
    },
    /** Hit slop widening the 1pt hairline to the 12pt divider hit area (6pt each side). */
    get dividerHitSlop(): Partial<{ top: number; right: number; bottom: number; left: number }> {
      const pad = (SPLIT_PANE_DIVIDER_HIT - SPLIT_PANE_DIVIDER_WIDTH) / 2;
      return isHorizontal() ? { left: pad, right: pad } : { top: pad, bottom: pad };
    },
    get dividerHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-border-hover") };
    },
    get dividerFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Handle pill: 14×28pt (horizontal) or 28×14pt (vertical), pill corners, 1pt border, surface fill, shadowXs. */
    get handleStyle(): ViewStyle {
      const horiz = isHorizontal();
      return {
        width: horiz ? SPLIT_PANE_HANDLE_WIDTH : SPLIT_PANE_HANDLE_HEIGHT,
        height: horiz ? SPLIT_PANE_HANDLE_HEIGHT : SPLIT_PANE_HANDLE_WIDTH,
        borderRadius: SPLIT_PANE_PILL_RADIUS,
        borderWidth: SPLIT_PANE_DIVIDER_WIDTH,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        alignItems: "center",
        justifyContent: "center",
        flexDirection: horiz ? "row" : "column",
        gap: SPLIT_PANE_GRIP_GAP,
        boxShadow: toneFinishes().elevation.shadowXs,
        ...transitionStyle(axis, "border-color, background-color"),
      } as ViewStyle;
    },
    get handleHoverStyle(): ViewStyle {
      return { borderColor: toneColor("tone-border-hover") };
    },
    /** Grip bar: 1.5×6pt (horizontal) or 6×1.5pt (vertical) muted capsule. */
    get gripBarStyle(): ViewStyle {
      const horiz = isHorizontal();
      return {
        width: horiz ? SPLIT_PANE_GRIP_BAR_WIDTH : SPLIT_PANE_GRIP_BAR_HEIGHT,
        height: horiz ? SPLIT_PANE_GRIP_BAR_HEIGHT : SPLIT_PANE_GRIP_BAR_WIDTH,
        borderRadius: 999,
        backgroundColor: toneColor("tone-ink-muted"),
      } as ViewStyle;
    },
    /**
     * Absolute placement of the collapse button stack over the divider near
     * its top (Tone `top-2`, centred on the hairline, 4pt gap between the
     * first-pane and trailing buttons).
     */
    get collapseButtonAtStyle(): ViewStyle {
      return {
        position: "absolute",
        top: SPLIT_PANE_COLLAPSE_BUTTON_OFFSET,
        left: "50%",
        marginLeft: -SPLIT_PANE_COLLAPSE_BUTTON_SIZE / 2,
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        zIndex: 20,
      } as ViewStyle;
    },
    /** Collapse button: 20×20pt paper square, radii.sm, 1pt border, shadowXs. */
    get collapseButtonStyle(): ViewStyle {
      return {
        width: SPLIT_PANE_COLLAPSE_BUTTON_SIZE,
        height: SPLIT_PANE_COLLAPSE_BUTTON_SIZE,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.sm,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: toneFinishes().elevation.shadowXs,
        zIndex: 20,
        cursor: "pointer",
        ...transitionStyle(axis, "border-color, background-color"),
      } as ViewStyle;
    },
    get collapseButtonHoverStyle(): ViewStyle {
      return {
        borderColor: toneColor("tone-border-hover"),
        backgroundColor: toneColor("tone-bg-hover"),
      };
    },
    get collapseButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Tiny chevron caret drawn with a rotated square outline (no icon subset dependency). */
    get collapseCaretStyle(): ViewStyle {
      return {
        width: 5,
        height: 5,
        borderLeftWidth: 1.25,
        borderBottomWidth: 1.25,
        borderColor: toneColor("tone-ink-muted"),
      } as ViewStyle;
    },
    caretRotation(side: "first" | "trailing"): string {
      // A border-left + border-bottom square: 45deg points left (collapse first), -135deg points right (trailing).
      return side === "first" ? "rotate(45deg)" : "rotate(-135deg)";
    },
    /** Floating restore pill anchor: corner for horizontal, centred top/bottom for vertical. */
    restoreAnchorStyle(collapsed: ToneSplitPaneCollapsed): ViewStyle {
      const horiz = isHorizontal();
      const first = collapsed === "first";
      if (horiz) {
        return {
          position: "absolute",
          top: SPLIT_PANE_RESTORE_OFFSET,
          ...(first ? { left: SPLIT_PANE_RESTORE_OFFSET } : { right: SPLIT_PANE_RESTORE_OFFSET }),
          zIndex: 30,
        } as ViewStyle;
      }
      return {
        position: "absolute",
        left: 0,
        right: 0,
        ...(first ? { top: SPLIT_PANE_RESTORE_OFFSET } : { bottom: SPLIT_PANE_RESTORE_OFFSET }),
        alignItems: "center",
        zIndex: 30,
      } as ViewStyle;
    },
    /** Restore pill button: paper surface pill, 1pt border, shadowSm, 28pt tall, 12pt sides. */
    get restoreButtonStyle(): ViewStyle {
      const sm = m().text.sm;
      return {
        minHeight: SPLIT_PANE_RESTORE_HEIGHT,
        height: SPLIT_PANE_RESTORE_HEIGHT,
        cursor: "pointer",
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: SPLIT_PANE_RESTORE_PAD_X,
        borderRadius: SPLIT_PANE_PILL_RADIUS,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: toneFinishes().elevation.shadowSm,
        ...transitionStyle(axis, "background-color, border-color"),
      } as ViewStyle;
    },
    get restoreButtonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get restoreButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get restoreTextStyle(): TextStyle {
      const sm = m().text.sm;
      return {
        fontSize: sm,
        fontWeight: 500,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
      } as TextStyle;
    },
  };
}

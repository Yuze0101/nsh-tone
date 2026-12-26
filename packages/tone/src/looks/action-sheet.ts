/**
 * Action sheet look: `ToneActionSheet` (catalog "Action Sheet" 底部操作表,
 * registry item `mobile`, source module `mobile.tsx`).
 *
 * A bottom sheet on the floating paper: `popover` fill, a 1pt top edge
 * (`tone-border` light / `tone-border-strong` dark), `radii.xl` (22pt)
 * top-only continuous corners, `shadowPopover`, capped to 85% of the screen
 * (86% when `contained` in a relative ancestor) and at most 672pt wide when
 * floating. The panel is a column holding:
 *  - the 36×4pt `tone-border-strong` grabber pill inside a 10/4pt tall,
 *    32pt-wide wide touch area (`-handle-area`) on mobile sheets without
 *    detents; on the modal `nsh/base` `Sheet` it is the sheet's grabber;
 *  - the header (when `title` or `description` is given): row, 12pt gap,
 *    20pt horizontal padding, 8pt top / 12pt bottom padding, a 1pt
 *    `tone-border` bottom rule, the copy column (2pt gap: 15pt/600 ink title
 *    with −0.015em tracking, single line ellipsis; 14pt caption muted
 *    description at 1.75 leading) and a ghost `icon-sm` `x` close button.
 *    Without a header the close button floats at the top end corner, 12pt
 *    inset (the body gains 56pt end padding);
 *  - the scrolling body: 20pt side padding, 16pt top padding, bottom padding
 *    `max(16, safe-area bottom, keyboard inset)`, 10pt gap between:
 *    - the action group: 1pt `tone-border`, `radii.lg` (16pt) continuous
 *      corners, `overflow: hidden`, `surface` fill, clip-then-border order;
 *      each action is a full-width 48pt-min pressed row (`Button`), centred,
 *      10pt gap, 16×12pt padding, 15pt/500 ink label (single line ellipsis;
 *      `tone-danger-ink` when destructive), optional 16pt leading icon in
 *      the same ink, 1pt `tone-border-subtle` top rule from the second row
 *      on, `tone-hover` fill on pointer hover, `tone-active` fill while
 *      pressed, 0.45 dim and no presses when disabled (TONE-022 floor; Tone
 *      uses 40%), colour transition 110ms `out`, focus halo;
 *    - the Cancel button: secondary paper (`surface`, 1pt
 *      `tone-border-strong`, `shadowXs`, `radii.md` 10pt corners), min
 *      height 46pt, 20pt horizontal padding, 15pt/600 ink centred label,
 *      `tone-hover` / `tone-active` fills, 0.98 press scale, focus halo.
 *
 * Copy: Cancel is `取消` / `Cancel` (or `cancelLabel`), the close button is
 * `关闭操作表` / `Close action sheet`, the dialog fallback name `操作表` /
 * `Action sheet` and the grabber `操作表手柄` / `Action sheet handle`, all
 * chosen from `locale` (`zh*` → Chinese). A destructive choice plays Tone's
 * warning haptic in the app; the library does not import `nsh/mobile`
 * (TONE-024), and the sheet's own slide/fade motion belongs to `nsh/base`
 * `Sheet` (contained sheets appear at once).
 */
import { keyboardFrame, safeArea, type TextStyle, type ViewStyle } from "nsh";
import { toneFinishes } from "../finishes";
import { TONE_DURATIONS, TONE_EASINGS } from "../motion";
import { focusRing, read, toneColor, toneNum, transitionStyle, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";

export type ActionSheetPhase = "hidden" | "entering" | "shown" | "exiting";

export interface ActionSheetItemState {
  destructive: boolean;
  disabled: boolean;
  /** First row of the group: no top divider. */
  first: boolean;
}

export interface ActionSheetLookOptions {
  locale?: Live<string | undefined>;
  title?: Live<string | undefined>;
  description?: Live<string | undefined>;
  cancelLabel?: Live<string | undefined>;
  contained?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
  backdropStyle?: ViewStyle;
}

export interface ActionSheetMotionSpec {
  reduced: boolean;
  instant: boolean;
  /** Contained panel enter tween (sheet spring fallback curve 300ms). */
  enterMs: number;
  /** Contained panel exit tween (surface exit 220ms). */
  exitMs: number;
  /** Contained backdrop fade in (surface 220ms). */
  backdropEnterMs: number;
  /** Contained backdrop fade out (micro 110ms). */
  backdropExitMs: number;
}

export const ACTION_SHEET_GAP = 10;
export const ACTION_SHEET_MAX_WIDTH = 672;
export const ACTION_SHEET_ACTION_MIN_HEIGHT = 48;
export const ACTION_SHEET_ACTION_PAD_X = 16;
export const ACTION_SHEET_ACTION_PAD_Y = 12;
export const ACTION_SHEET_ACTION_GAP = 10;
export const ACTION_SHEET_ICON_SIZE = 16;
export const ACTION_SHEET_DISABLED_OPACITY = 0.45;
export const ACTION_SHEET_CANCEL_MIN_HEIGHT = 46;
export const ACTION_SHEET_CANCEL_PAD_X = 20;
export const ACTION_SHEET_PRESS_SCALE = 0.98;
export const ACTION_SHEET_TRANSITION_MS = TONE_DURATIONS.micro ?? 110;
export const ACTION_SHEET_PANEL_PAD_X = 20;
export const ACTION_SHEET_BODY_PAD_TOP = 16;
export const ACTION_SHEET_BODY_MIN_PAD_BOTTOM = 16;
export const ACTION_SHEET_BODY_CLOSE_END_PAD = 56;
export const ACTION_SHEET_HEADER_PAD_TOP = 8;
export const ACTION_SHEET_HEADER_PAD_BOTTOM = 12;
export const ACTION_SHEET_HEADER_GAP = 12;
export const ACTION_SHEET_HEADER_COPY_GAP = 2;
export const ACTION_SHEET_CLOSE_INSET = 12;
export const ACTION_SHEET_HANDLE_W = 36;
export const ACTION_SHEET_HANDLE_H = 4;
export const ACTION_SHEET_HANDLE_RADIUS = 9999;
export const ACTION_SHEET_HANDLE_PAD_TOP = 10;
export const ACTION_SHEET_HANDLE_PAD_BOTTOM = 4;
export const ACTION_SHEET_HANDLE_PAD_X = 32;
export const ACTION_SHEET_CONTAINED_MAX_HEIGHT = "86%";
export const ACTION_SHEET_FLOATING_MAX_HEIGHT = "85%";
export const ACTION_SHEET_HEADING_TRACKING = -0.015;
export const ACTION_SHEET_DESCRIPTION_LEADING = 1.75;

/** Resolved contained-sheet motion durations for a motion state. */
export function resolveActionSheetMotion(state: { reduced?: boolean; instant?: boolean } = {}): ActionSheetMotionSpec {
  if (state.instant) {
    return { reduced: true, instant: true, enterMs: 0, exitMs: 0, backdropEnterMs: 0, backdropExitMs: 0 };
  }
  if (state.reduced) {
    return { reduced: true, instant: false, enterMs: 120, exitMs: 120, backdropEnterMs: 120, backdropExitMs: 120 };
  }
  return {
    reduced: false,
    instant: false,
    enterMs: TONE_DURATIONS.sheet ?? 300,
    exitMs: TONE_DURATIONS.surface ?? 220,
    backdropEnterMs: TONE_DURATIONS.surface ?? 220,
    backdropExitMs: TONE_DURATIONS.micro ?? 110,
  };
}

/** Cancel label: explicit `cancelLabel`, else 取消 / Cancel. */
export function resolveActionSheetCancelLabel(cancelLabel?: string | null, locale?: string | null): string {
  if (cancelLabel !== undefined && cancelLabel !== null) return cancelLabel;
  return isChineseLocale(locale ?? undefined) ? "取消" : "Cancel";
}

/** Close button name: 关闭操作表 / Close action sheet. */
export function resolveActionSheetCloseLabel(locale?: string | null): string {
  return isChineseLocale(locale ?? undefined) ? "关闭操作表" : "Close action sheet";
}

/** Grabber name for the modal sheet: 操作表手柄 / Action sheet handle. */
export function resolveActionSheetHandleLabel(locale?: string | null): string {
  return isChineseLocale(locale ?? undefined) ? "操作表手柄" : "Action sheet handle";
}

/** Dialog name: non-empty title, else 操作表 / Action sheet. */
export function resolveActionSheetLabel(title?: string | null, locale?: string | null): string {
  if (title !== undefined && title !== null && title.length > 0) return title;
  return isChineseLocale(locale ?? undefined) ? "操作表" : "Action sheet";
}

/** Body bottom padding: `max(16, safe-area bottom, keyboard inset)`. */
export function actionSheetBodyPaddingBottom(safeBottom?: number, keyboardHeight?: number): number {
  const safe = typeof safeBottom === "number" && Number.isFinite(safeBottom) ? safeBottom : 0;
  const keyboard = typeof keyboardHeight === "number" && Number.isFinite(keyboardHeight) ? keyboardHeight : 0;
  return Math.max(ACTION_SHEET_BODY_MIN_PAD_BOTTOM, safe, keyboard);
}

/** Reactive action sheet look. */
export function actionSheetLook(options: ActionSheetLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const state = () => axis.motion.state();
  const dark = () => toneFinishes().polarity === "dark";
  const locale = () => read(options.locale);
  const contained = () => !!read(options.contained, false);
  const title = () => read(options.title);
  const description = () => read(options.description);
  const hasHeader = () => title() !== undefined || description() !== undefined;
  const cancelLabel = () => resolveActionSheetCancelLabel(read(options.cancelLabel), locale());

  const bottomPad = (): number => {
    const insets = safeArea() as { bottom?: number } | null | undefined;
    const keyboard = keyboardFrame() as { height?: number } | null | undefined;
    return actionSheetBodyPaddingBottom(insets?.bottom, keyboard?.height);
  };

  const motionProps = () => transitionStyle(axis, "background-color, color", { durationMs: ACTION_SHEET_TRANSITION_MS, easing: "out" });

  return {
    get contained(): boolean {
      return contained();
    },
    get hasHeader(): boolean {
      return hasHeader();
    },
    get title(): string | undefined {
      return title();
    },
    get description(): string | undefined {
      return description();
    },
    /** Resolved Cancel label (取消 / Cancel, or `cancelLabel`). */
    get cancelLabel(): string {
      return cancelLabel();
    },
    /** Close button name (关闭操作表 / Close action sheet). */
    get closeLabel(): string {
      return resolveActionSheetCloseLabel(locale());
    },
    /** Grabber name for the modal sheet (操作表手柄 / Action sheet handle). */
    get handleLabel(): string {
      return resolveActionSheetHandleLabel(locale());
    },
    /** Dialog name: title, else 操作表 / Action sheet. */
    get dialogLabel(): string {
      return resolveActionSheetLabel(title(), locale());
    },
    /** Contained layer: absolute fill of the relative ancestor, bottom-centred row at `tone-z-dock` (40). */
    get layerStyle(): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        zIndex: toneNum("tone-z-dock"),
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "center",
      };
    },
    /** Contained backdrop: full-bleed `tone-scrim`. */
    get backdropStyle(): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        backgroundColor: toneColor("tone-scrim"),
        ...(options.backdropStyle ?? {}),
      };
    },
    /** Backdrop style for the modal `Sheet`. */
    get sheetBackdropStyle(): ViewStyle {
      return {
        backgroundColor: toneColor("tone-scrim"),
        ...(options.backdropStyle ?? {}),
      };
    },
    /** Panel paper: popover fill, 1pt top edge, xl top corners, popover shadow; contained max 86% / floating 85%, up to 672pt wide when floating. */
    get panelStyle(): ViewStyle {
      const r = m().radii;
      const cap = contained() ? undefined : ACTION_SHEET_MAX_WIDTH;
      return {
        position: "relative",
        width: "100%",
        ...(cap !== undefined ? { maxWidth: cap } : {}),
        flexDirection: "column",
        flexShrink: 1,
        overflow: "hidden",
        backgroundColor: toneColor("tone-bg-popover"),
        borderTopWidth: 1,
        borderTopColor: toneColor(dark() ? "tone-border-strong" : "tone-border"),
        borderTopLeftRadius: r.xl,
        borderTopRightRadius: r.xl,
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowPopover,
        maxHeight: contained() ? ACTION_SHEET_CONTAINED_MAX_HEIGHT : ACTION_SHEET_FLOATING_MAX_HEIGHT,
        ...(read(options.style) ?? {}),
      };
    },
    /** Popup style for the modal `nsh/base` `Sheet`: full width capped to 672pt, centred; the paper lives on `modalPaperStyle`/the root column. */
    get modalPanelStyle(): ViewStyle {
      return {
        width: "100%",
        maxWidth: ACTION_SHEET_MAX_WIDTH,
        marginHorizontal: "auto",
        flexDirection: "column",
        flexShrink: 1,
      };
    },
    /** Modal paper on the root column: popover fill, 1pt top edge, xl top corners, popover shadow, 85% cap, clipped. */
    get modalPaperStyle(): ViewStyle {
      const r = m().radii;
      return {
        overflow: "hidden",
        backgroundColor: toneColor("tone-bg-popover"),
        borderTopWidth: 1,
        borderTopColor: toneColor(dark() ? "tone-border-strong" : "tone-border"),
        borderTopLeftRadius: r.xl,
        borderTopRightRadius: r.xl,
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowPopover,
        maxHeight: ACTION_SHEET_FLOATING_MAX_HEIGHT,
        ...(read(options.style) ?? {}),
      };
    },
    /** Resolved contained-sheet motion durations for the current motion scope. */
    get motion(): ActionSheetMotionSpec {
      return resolveActionSheetMotion(state());
    },
    /** Contained panel exit time before unmounting (0 under instant motion). */
    get exitDurationMs(): number {
      return resolveActionSheetMotion(state()).exitMs;
    },
    /** Contained panel enter/exit motion style: slide up from 100% + fade from 0.92 on the 300ms drawer curve; exit drops to 100% + 0.85 over the 220ms spatial exit; reduced fades opacity only over 120ms; instant cuts. */
    panelMotionStyle(phase: ActionSheetPhase): ViewStyle {
      if (phase === "hidden") return { opacity: 0 };
      const spec = resolveActionSheetMotion(state());
      if (spec.instant) {
        return {
          opacity: phase === "exiting" ? 0 : 1,
          transitionProperty: "opacity",
          transitionDuration: 0,
          transitionTimingFunction: "linear",
        };
      }
      if (phase === "exiting") {
        return {
          opacity: spec.reduced ? 0 : 0.85,
          ...(spec.reduced ? {} : { transform: "translateY(100%)" }),
          transitionProperty: spec.reduced ? "opacity" : "opacity, transform",
          transitionDuration: spec.exitMs,
          transitionTimingFunction: spec.reduced ? TONE_EASINGS.out!.css : TONE_EASINGS.exitSpatial!.css,
        };
      }
      return {
        opacity: phase === "entering" ? (spec.reduced ? 0 : 0.92) : 1,
        ...(spec.reduced ? {} : { transform: phase === "entering" ? "translateY(100%)" : "translateY(0%)" }),
        transitionProperty: spec.reduced ? "opacity" : "opacity, transform",
        transitionDuration: spec.enterMs,
        transitionTimingFunction: spec.reduced ? TONE_EASINGS.out!.css : TONE_EASINGS.drawer!.css,
      };
    },
    /** Contained backdrop fade: in over 220ms `out`, out over 110ms `exit`; reduced 120ms opacity; instant cuts. */
    backdropMotionStyle(phase: ActionSheetPhase): ViewStyle {
      if (phase === "hidden") return { opacity: 0 };
      const spec = resolveActionSheetMotion(state());
      if (spec.instant) {
        return {
          opacity: phase === "exiting" ? 0 : 1,
          transitionProperty: "opacity",
          transitionDuration: 0,
          transitionTimingFunction: "linear",
        };
      }
      if (phase === "exiting") {
        return {
          opacity: 0,
          transitionProperty: "opacity",
          transitionDuration: spec.backdropExitMs,
          transitionTimingFunction: spec.reduced ? TONE_EASINGS.out!.css : TONE_EASINGS.exit!.css,
        };
      }
      return {
        opacity: phase === "entering" ? 0 : 1,
        transitionProperty: "opacity",
        transitionDuration: spec.backdropEnterMs,
        transitionTimingFunction: TONE_EASINGS.out!.css,
      };
    },
    /** Root column inside the panel: shrinks inside the height cap so the body scrolls. */
    get rootStyle(): ViewStyle {
      return {
        position: "relative",
        flexDirection: "column",
        flexShrink: 1,
        minHeight: 0,
        overflow: "hidden",
      };
    },
    /** Grabber touch area (modal sheet grabber / contained handle row). */
    get handleAreaStyle(): ViewStyle {
      return {
        alignSelf: "center",
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        width: ACTION_SHEET_HANDLE_W,
        paddingTop: ACTION_SHEET_HANDLE_PAD_TOP,
        paddingBottom: ACTION_SHEET_HANDLE_PAD_BOTTOM,
      };
    },
    /** Grabber pill: 36×4pt `tone-border-strong`. */
    get handleStyle(): ViewStyle {
      return {
        width: ACTION_SHEET_HANDLE_W,
        height: ACTION_SHEET_HANDLE_H,
        borderRadius: ACTION_SHEET_HANDLE_RADIUS,
        backgroundColor: toneColor("tone-border-strong"),
      };
    },
    /** Header row: copy + close over a 1pt `tone-border` bottom rule. */
    get headerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: ACTION_SHEET_HEADER_GAP,
        flexShrink: 0,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
        paddingHorizontal: ACTION_SHEET_PANEL_PAD_X,
        paddingTop: ACTION_SHEET_HEADER_PAD_TOP,
        paddingBottom: ACTION_SHEET_HEADER_PAD_BOTTOM,
      };
    },
    /** Title/description copy column. */
    get headerCopyStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0, gap: ACTION_SHEET_HEADER_COPY_GAP };
    },
    /** Title: base 15pt / 600 ink, −0.015em tracking, single line ellipsis. */
    get titleStyle(): TextStyle {
      const size = m().text.base ?? 15;
      return {
        fontSize: size,
        fontWeight: 600,
        color: toneColor("tone-ink"),
        letterSpacing: ACTION_SHEET_HEADING_TRACKING * size,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      } as TextStyle;
    },
    /** Description: caption 14pt muted at 1.75 leading. */
    get descriptionStyle(): TextStyle {
      const size = m().text.caption ?? 14;
      return {
        fontSize: size,
        lineHeight: size * ACTION_SHEET_DESCRIPTION_LEADING,
        color: toneColor("tone-ink-muted"),
      };
    },
    /** Floating close button slot when there is no header: 12pt from the top end corner. */
    get closeSlotStyle(): ViewStyle {
      return { position: "absolute", end: ACTION_SHEET_CLOSE_INSET, top: ACTION_SHEET_CLOSE_INSET, zIndex: 20 };
    },
    /** Scrolling body viewport shrinks inside the panel. */
    get bodyScrollStyle(): ViewStyle {
      return { flexShrink: 1, minHeight: 0 };
    },
    /** Body content: 20pt sides, 16pt top, bottom padding above safe area/keyboard, 10pt gap. */
    get bodyContentStyle(): ViewStyle {
      return {
        gap: ACTION_SHEET_GAP,
        paddingStart: ACTION_SHEET_PANEL_PAD_X,
        paddingEnd: hasHeader() ? ACTION_SHEET_PANEL_PAD_X : ACTION_SHEET_BODY_CLOSE_END_PAD,
        paddingTop: ACTION_SHEET_BODY_PAD_TOP,
        paddingBottom: bottomPad(),
      };
    },
    /** Action group: hairline edge, radii.lg 16pt continuous corners, surface fill, clipped. */
    get groupStyle(): ViewStyle {
      return {
        overflow: "hidden",
        borderRadius: m().radii.lg,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
      };
    },
    /** Action row: full-width centred 48pt-min button, 16×12pt padding, 10pt gap; divider from row 2; disabled 0.45. */
    actionStyle(state: ActionSheetItemState): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: ACTION_SHEET_ACTION_GAP,
        width: "100%",
        minHeight: ACTION_SHEET_ACTION_MIN_HEIGHT,
        paddingHorizontal: ACTION_SHEET_ACTION_PAD_X,
        paddingVertical: ACTION_SHEET_ACTION_PAD_Y,
        backgroundColor: "transparent",
        ...(state.first ? {} : { borderTopWidth: 1, borderTopColor: toneColor("tone-border-subtle") }),
        ...(state.disabled ? { opacity: ACTION_SHEET_DISABLED_OPACITY } : {}),
        ...motionProps(),
      };
    },
    /** Pointer hover fill for an enabled action (`tone-hover`). */
    actionHoverStyle(state: ActionSheetItemState): ViewStyle | undefined {
      if (state.disabled) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover"), ...motionProps() };
    },
    /** Press fill for an enabled action (`tone-active`). */
    actionActiveStyle(state: ActionSheetItemState): ViewStyle | undefined {
      if (state.disabled) return undefined;
      return { backgroundColor: toneColor("tone-bg-active"), ...motionProps() };
    },
    /** Row inside the action button: icon slot + label, 10pt gap, centred. */
    get actionContentStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: ACTION_SHEET_ACTION_GAP,
        maxWidth: "100%",
      };
    },
    /** 16×16pt leading icon slot. */
    get actionIconStyle(): ViewStyle {
      return {
        width: ACTION_SHEET_ICON_SIZE,
        height: ACTION_SHEET_ICON_SIZE,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
      };
    },
    /** Icon tint: `tone-danger-ink` when destructive, else ink. */
    actionIconTint(state: ActionSheetItemState): string {
      return toneColor(state.destructive ? "tone-danger-ink" : "tone-ink");
    },
    /** Action label: base 15pt / 500, ink or danger-ink, single line ellipsis. */
    actionLabelStyle(state: ActionSheetItemState): TextStyle {
      return {
        fontSize: m().text.base ?? 15,
        fontWeight: 500,
        color: toneColor(state.destructive ? "tone-danger-ink" : "tone-ink"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
        flexShrink: 1,
      } as TextStyle;
    },
    /** Cancel button: secondary paper, 46pt min height, 20pt sides, radii.md 10pt continuous corners, shadowXs. */
    get cancelStyle(): ViewStyle {
      const r = m().radii;
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        width: "100%",
        minHeight: ACTION_SHEET_CANCEL_MIN_HEIGHT,
        paddingHorizontal: ACTION_SHEET_CANCEL_PAD_X,
        borderRadius: r.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border-strong"),
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: toneFinishes().elevation.shadowXs,
        ...motionProps(),
      };
    },
    /** Cancel hover fill (`tone-hover`). */
    get cancelHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover"), ...motionProps() };
    },
    /** Cancel press: `tone-active` fill and 0.98 scale. */
    get cancelActiveStyle(): ViewStyle {
      return {
        backgroundColor: toneColor("tone-bg-active"),
        scale: ACTION_SHEET_PRESS_SCALE,
        ...motionProps(),
      };
    },
    /** Cancel label: base 15pt / 600 ink, centred. */
    get cancelTextStyle(): TextStyle {
      return {
        fontSize: m().text.base ?? 15,
        fontWeight: 600,
        color: toneColor("tone-ink"),
        textAlign: "center",
        numberOfLines: 1,
      } as TextStyle;
    },
    /** Keyboard focus halo on actions and Cancel. */
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
  };
}

export type ActionSheetLook = ReturnType<typeof actionSheetLook>;

/**
 * Selection toolbar look: `ToneSelectionToolbar`, Tone UI's viewport-clamped
 * overlay glass text-selection action bar (catalog "Selection Toolbar"
 * 划词悬浮工具栏, registry item `fluid`, source module `fluid.tsx`).
 *
 * A floating glass capsule (`ToneGlass`-equivalent floating paper: `popover`
 * fill, 1pt `tone-border` / dark `tone-border-strong`, popover shadow, 10pt
 * `md` continuous corners, 4pt padding, 2pt action gap) that appears above a
 * text selection, centred horizontally and 10pt off the selection box (NSH
 * `Overlay` flips it below when there is no room above; 12pt edge margin).
 * Actions are 28pt-tall buttons (`radii.sm` 6pt corners, 10pt horizontal
 * padding, 2pt gap, 13pt/500 ink label, optional leading icon, optional
 * trailing `ToneKbd`); `dividerBefore` adds a 1pt × 16pt `tone-border`
 * separator; `destructive` actions use `danger-ink` text with `danger-soft`
 * hover; disabled actions are dimmed to 0.45 and refuse presses. The
 * toolbar enters/exits from `opacity 0 / scale 0.96 / translateY ±5pt`
 * (toward the selection: +5pt when below, −5pt when above; exit 4pt) on the
 * snappy spring (520/38/0.9) with a 110ms exit on the `exit` curve; reduced
 * fades 120ms; instant cuts.
 *
 * An action with `inlineInput` morphs the capsule into an inline input mode:
 * 28pt back button (`arrow-left`), optional action icon in `accent-ink`, a
 * 28pt-tall borderless text field (200pt wide, 240pt on wide windows, 13pt
 * ink text, `faint` placeholder, caret focus ring), and a primary ToneButton
 * (`size="sm"`, 28pt tall, label + `corner-down-left` 11pt glyph) that
 * submits the trimmed value with the selected text (`onSubmit(inputValue,
 * selectedText)` plus `onSelect(selectedText)` and `onAction(action.id,
 * selectedText)`) and closes the toolbar. The field mode enters with
 * `opacity 0 / scale 0.96` on the snappy spring and exits over the instant
 * (75ms) curve; the action row `scale 0.97`. Enter submits (IME composition
 * ignores it); Escape leaves input mode (back to actions) or closes the
 * toolbar; a press outside closes it while in input mode.
 */
import { colorScheme, safeArea, type InputStyle, type TextStyle, type ViewStyle } from "nsh";
import {
  TONE_DURATIONS,
  TONE_EASINGS,
  TONE_SPRINGS,
  toneSpringTimingFunction,
  type ToneSpringSpec,
} from "../motion";
import { focusRing, read, toneColor, toneNum, transitionStyle, useLookAxis, type Live } from "./common";
import { resolveTransitionPanelDirection } from "./transition-panel";

export type ToneSelectionToolbarPlacement = "top" | "bottom";

export interface FluidSelectionInlineInputCopy {
  /** Fallback placeholder (`输入{label}指令...` / `{label}...`). */
  placeholder: (label: string) => string;
  /** Fallback submit label (`发送` / `Apply`). */
  submitLabel: string;
  /** Back button accessible label (`返回操作条` / `Back to actions`). */
  backLabel: string;
}

export interface FluidSelectionMotionSpec {
  reduced: boolean;
  instant: boolean;
  /** Toolbar enter/exit duration (0 under instant motion). */
  enterMs: number;
  /** Toolbar exit duration (0 under instant motion). */
  exitMs: number;
  /** Inner content swap exit duration (75ms instant, reduced 120ms, else 75ms). */
  innerExitMs: number;
}

export interface FluidSelectionLookOptions {
  placement?: Live<ToneSelectionToolbarPlacement | undefined>;
  locale?: Live<string | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Default gap between the selection box and the toolbar (Tone `offset = 10`). */
export const SELECTION_TOOLBAR_DEFAULT_OFFSET = 10;
/** Distance the floating toolbar keeps from the root edges (Tone `padding = 12`). */
export const SELECTION_TOOLBAR_MARGIN = 12;
/** Toolbar glass surface padding (`p-1`). */
export const SELECTION_TOOLBAR_PAD = 4;
/** Gap between actions (`gap-0.5`). */
export const SELECTION_TOOLBAR_GAP = 2;
/** Action button height (`h-7`). */
export const SELECTION_TOOLBAR_ACTION_H = 28;
/** Action horizontal padding (`px-2.5`). */
export const SELECTION_TOOLBAR_ACTION_PAD_X = 10;
/** Action icon/label gap (`gap-1.5`) and min label size. */
export const SELECTION_TOOLBAR_ACTION_GAP = 6;
/** Divider: 1pt wide, 16pt tall, 2pt horizontal margin (`mx-0.5 h-4 w-px`). */
export const SELECTION_TOOLBAR_DIVIDER_W = 1;
export const SELECTION_TOOLBAR_DIVIDER_H = 16;
export const SELECTION_TOOLBAR_DIVIDER_MX = 2;
/** Inline input mode: icon button 28pt, field height 28pt, field width 200 / 240 wide, submit height 28pt. */
export const SELECTION_TOOLBAR_INPUT_BTN = 28;
export const SELECTION_TOOLBAR_INPUT_ICON = 13;
export const SELECTION_TOOLBAR_INPUT_H = 28;
export const SELECTION_TOOLBAR_INPUT_W = 200;
export const SELECTION_TOOLBAR_INPUT_W_WIDE = 240;
export const SELECTION_TOOLBAR_INPUT_NARROW = 640;
export const SELECTION_TOOLBAR_INPUT_PAD_X = 4;
export const SELECTION_TOOLBAR_INPUT_GAP = 6;
export const SELECTION_TOOLBAR_SUBMIT_H = 28;
export const SELECTION_TOOLBAR_SUBMIT_PAD_X = 10;
export const SELECTION_TOOLBAR_SUBMIT_ICON = 11;
/** Enter/exit scale and travel (`scale 0.96`, y ±5 enter / ±4 exit; inner 0.97 / 0.96). */
export const SELECTION_TOOLBAR_ENTER_SCALE = 0.96;
export const SELECTION_TOOLBAR_ENTER_TRAVEL = 5;
export const SELECTION_TOOLBAR_EXIT_TRAVEL = 4;
export const SELECTION_TOOLBAR_ACTIONS_SCALE = 0.97;
export const SELECTION_TOOLBAR_INPUT_SCALE = 0.96;
/** Motion durations. */
export const SELECTION_TOOLBAR_SNAPPY_MS = TONE_DURATIONS.springSnappy ?? 240;
export const SELECTION_TOOLBAR_EXIT_MS = TONE_DURATIONS.micro ?? 110;
export const SELECTION_TOOLBAR_INNER_EXIT_MS = TONE_DURATIONS.instant ?? 75;
export const SELECTION_TOOLBAR_REDUCED_MS = 120;
export const SELECTION_TOOLBAR_SNAPPY_SPRING: ToneSpringSpec = (() => {
  const s = TONE_SPRINGS.snappy;
  return { stiffness: s?.stiffness ?? 520, damping: s?.damping ?? 38, mass: s?.mass ?? 0.9 };
})();

/** Resolves the localized toolbar copy. */
export function resolveSelectionToolbarCopy(locale?: string): {
  isZh: boolean;
  ariaLabel: string;
  backLabel: string;
  fallbackSubmit: string;
  placeholderFor: (label: string) => string;
} {
  const isZh = (locale ?? "en").toLowerCase().startsWith("zh");
  return {
    isZh,
    ariaLabel: isZh ? "文本选区快捷操作" : "Text selection actions",
    backLabel: isZh ? "返回操作条" : "Back to actions",
    fallbackSubmit: isZh ? "发送" : "Apply",
    placeholderFor: (label: string) => (isZh ? `输入${label}指令...` : `${label}...`),
  };
}

/** Normalizes the selection text: trimmed length must reach `minLength` (default 1). */
export function selectionMeetsMinLength(text: string, minLength = 1): boolean {
  const trimmed = text.trim();
  return trimmed.length >= Math.max(0, minLength);
}

/** Trimmed selection text, or null when it fails `minLength` or is empty. */
export function acceptSelectionText(text: string, minLength = 1): string | null {
  const trimmed = text.trim();
  if (trimmed.length < Math.max(0, minLength)) return null;
  return trimmed;
}

/** Normalizes `minLength` (non-negative finite, else 1). */
export function resolveSelectionMinLength(minLength?: number): number {
  return typeof minLength === "number" && Number.isFinite(minLength) && minLength >= 0 ? minLength : 1;
}

/** Normalizes `offset` (non-negative finite, else 10). */
export function resolveSelectionOffset(offset?: number): number {
  return typeof offset === "number" && Number.isFinite(offset) && offset >= 0 ? offset : SELECTION_TOOLBAR_DEFAULT_OFFSET;
}

/** Whether the toolbar should show: enabled, non-empty accepted text, not dragging, and a known box. */
export function shouldShowSelectionToolbar(
  disabled: boolean,
  text: string,
  minLength: number,
  dragging: boolean,
  hasBounds: boolean,
  inInputMode: boolean,
): boolean {
  if (disabled) return false;
  if (inInputMode) return true;
  if (dragging) return false;
  if (!hasBounds) return false;
  return acceptSelectionText(text, minLength) !== null;
}

/** Motion spec under the current motion state. */
export function resolveSelectionMotion(state: { reduced?: boolean; instant?: boolean } = {}): FluidSelectionMotionSpec {
  if (state.instant) return { reduced: true, instant: true, enterMs: 0, exitMs: 0, innerExitMs: 0 };
  if (state.reduced) {
    return { reduced: true, instant: false, enterMs: SELECTION_TOOLBAR_REDUCED_MS, exitMs: SELECTION_TOOLBAR_REDUCED_MS, innerExitMs: SELECTION_TOOLBAR_REDUCED_MS };
  }
  return {
    reduced: false,
    instant: false,
    enterMs: SELECTION_TOOLBAR_SNAPPY_MS,
    exitMs: SELECTION_TOOLBAR_EXIT_MS,
    innerExitMs: SELECTION_TOOLBAR_INNER_EXIT_MS,
  };
}

/** Toolbar enter/exit translateY: toward the selection (below: +5pt, above: −5pt) enter; ∓4pt exit. */
export function resolveSelectionToolbarTravel(placement: ToneSelectionToolbarPlacement, kind: "enter" | "exit"): number {
  const distance = kind === "enter" ? SELECTION_TOOLBAR_ENTER_TRAVEL : SELECTION_TOOLBAR_EXIT_TRAVEL;
  return placement === "top" ? distance : -distance;
}

/** Inline input width for the window width (200pt, 240pt at ≥ 640pt). */
export function resolveSelectionInputWidth(windowWidth: number): number {
  return windowWidth >= SELECTION_TOOLBAR_INPUT_NARROW ? SELECTION_TOOLBAR_INPUT_W_WIDE : SELECTION_TOOLBAR_INPUT_W;
}

/** Whether the submit button is enabled: trimmed input non-empty. */
export function resolveSelectionCanSubmit(input: string): boolean {
  return input.trim().length > 0;
}

/** Reactive look. */
export function selectionToolbarLook(options: FluidSelectionLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const state = () => axis.motion.state();
  const placement = (): ToneSelectionToolbarPlacement => (read(options.placement) === "top" ? "top" : "bottom");
  const locale = (): string | undefined => read(options.locale);
  const copy = () => resolveSelectionToolbarCopy(locale());
  const dark = (): boolean => colorScheme() === "dark";

  return {
    axis,
    get placement(): ToneSelectionToolbarPlacement {
      return placement();
    },
    get copy(): ReturnType<typeof resolveSelectionToolbarCopy> {
      return copy();
    },
    get dark(): boolean {
      return dark();
    },
    get motion(): FluidSelectionMotionSpec {
      return resolveSelectionMotion(state());
    },
    /** Toolbar capsule layout: row, 2pt gap, 4pt padding (paper surface comes from `ToneGlass` tier floating rounded md). */
    get barStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: SELECTION_TOOLBAR_GAP,
        padding: SELECTION_TOOLBAR_PAD,
        ...(read(options.style) ?? {}),
      };
    },
    /** Inner action row: 2pt gap. */
    get actionsRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: SELECTION_TOOLBAR_GAP };
    },
    /** Inner input row: 6pt gap, 2pt end padding (`gap-1.5 pe-0.5`). */
    get inputRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: SELECTION_TOOLBAR_INPUT_GAP, paddingEnd: 2 };
    },
    /** Action button: 28pt tall, 6pt corners, 10pt padding, 6pt gap, 13pt/500 ink. */
    actionButtonStyle(destructive: boolean, disabled: boolean): ViewStyle {
      return {
        height: SELECTION_TOOLBAR_ACTION_H,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: SELECTION_TOOLBAR_ACTION_GAP,
        paddingHorizontal: SELECTION_TOOLBAR_ACTION_PAD_X,
        borderRadius: m().radii.sm,
        ...(disabled ? { opacity: 0.45 } : {}),
        ...transitionStyle(axis, "background-color, color", { durationMs: TONE_DURATIONS.micro ?? 110, easing: "out" }),
      };
    },
    /** Action hover fill: destructive → `danger-soft`, else `hover`. */
    actionHoverStyle(destructive: boolean, disabled: boolean): ViewStyle | undefined {
      if (disabled) return undefined;
      return {
        backgroundColor: toneColor(destructive ? "tone-danger-soft" : "tone-bg-hover"),
        ...transitionStyle(axis, "background-color", { durationMs: TONE_DURATIONS.micro ?? 110, easing: "out" }),
      };
    },
    actionLabelStyle(destructive: boolean): TextStyle {
      const size = m().text.sm ?? 13;
      return {
        fontSize: size,
        fontWeight: 500,
        lineHeight: Math.round(size * 1.3),
        color: toneColor(destructive ? "tone-danger-ink" : "tone-ink"),
        ...({ numberOfLines: 1 } as object),
      } as TextStyle;
    },
    actionIconTint(destructive: boolean): string {
      return toneColor(destructive ? "tone-danger-ink" : "tone-ink");
    },
    /** Shortcut chip spacing (`ms-0.5`). */
    get shortcutStyle(): ViewStyle {
      return { marginStart: 2 };
    },
    /** Divider: 1×16pt `tone-border`, 2pt horizontal margin, hidden from accessibility. */
    get dividerStyle(): ViewStyle {
      return {
        width: SELECTION_TOOLBAR_DIVIDER_W,
        height: SELECTION_TOOLBAR_DIVIDER_H,
        backgroundColor: toneColor("tone-border"),
        marginHorizontal: SELECTION_TOOLBAR_DIVIDER_MX,
      };
    },
    /** Back button: 28pt square ghost, muted glyph → ink and hover fill on hover. */
    backButtonStyle(hovered: boolean): ViewStyle {
      return {
        width: SELECTION_TOOLBAR_INPUT_BTN,
        height: SELECTION_TOOLBAR_INPUT_BTN,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.sm,
        backgroundColor: toneColor(hovered ? "tone-bg-hover" : "transparent"),
        flexShrink: 0,
        ...transitionStyle(axis, "background-color, color", { durationMs: TONE_DURATIONS.micro ?? 110, easing: "out" }),
      };
    },
    backIconTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-muted");
    },
    /** Inline input icon slot: `accent-ink` tint, non-shrinking. */
    get inputIconSlotStyle(): ViewStyle {
      return { flexShrink: 0, alignItems: "center", justifyContent: "center" };
    },
    get inputIconTint(): string {
      return toneColor("tone-accent-ink");
    },
    /** Inline text field: 28pt tall, transparent, 4pt horizontal padding, 13pt ink (16pt narrow), faint placeholder. */
    inputStyle(windowWidth: number): InputStyle {
      const narrow = windowWidth < SELECTION_TOOLBAR_INPUT_NARROW;
      return {
        height: SELECTION_TOOLBAR_INPUT_H,
        width: resolveSelectionInputWidth(windowWidth),
        paddingHorizontal: SELECTION_TOOLBAR_INPUT_PAD_X,
        fontSize: narrow ? 16 : m().text.sm ?? 13,
        lineHeight: Math.round((narrow ? 16 : m().text.sm ?? 13) * 1.35),
        color: toneColor("tone-ink"),
        placeholderColor: toneColor("tone-ink-faint"),
        caretColor: toneColor("tone-control-accent"),
        backgroundColor: "transparent",
        borderWidth: 0,
      };
    },
    get inputFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Submit ToneButton extra style: 28pt tall, 10pt padding, 6pt gap, non-shrinking. */
    get submitButtonStyle(): ViewStyle {
      return {
        height: SELECTION_TOOLBAR_SUBMIT_H,
        paddingHorizontal: SELECTION_TOOLBAR_SUBMIT_PAD_X,
        gap: SELECTION_TOOLBAR_ACTION_GAP,
        flexShrink: 0,
      };
    },
    get submitTextStyle(): TextStyle {
      const size = m().text.sm ?? 13;
      return {
        fontSize: size,
        fontWeight: 600,
        lineHeight: Math.round(size * 1.3),
        color: toneColor("tone-ink-on-primary"),
        ...({ numberOfLines: 1 } as object),
      } as TextStyle;
    },
    get submitIconTint(): string {
      return toneColor("tone-ink-on-primary");
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Toolbar enter/exit motion by phase. */
    barMotionStyle(phase: "hidden" | "entering" | "shown" | "exiting", placementNow: ToneSelectionToolbarPlacement): ViewStyle {
      if (phase === "hidden") return { opacity: 0 };
      const st = resolveSelectionMotion(state());
      const pl = placementNow;
      const tf = (t: { y: number; scale: number }) => `translateY(${t.y}px) scale(${t.scale})`;
      const enterTiming = st.reduced ? TONE_EASINGS.out!.css : toneSpringTimingFunction("snappy");
      const exitTiming = st.reduced ? TONE_EASINGS.out!.css : TONE_EASINGS.exit!.css;
      if (st.instant) {
        return { opacity: phase === "exiting" ? 0 : 1, transitionProperty: "opacity", transitionDuration: 0, transitionTimingFunction: "linear" };
      }
      if (phase === "exiting") {
        return {
          opacity: 0,
          ...(st.reduced ? {} : { transform: tf({ y: resolveSelectionToolbarTravel(pl, "exit"), scale: SELECTION_TOOLBAR_ENTER_SCALE }) }),
          transitionProperty: st.reduced ? "opacity" : "opacity, transform",
          transitionDuration: st.exitMs,
          transitionTimingFunction: exitTiming,
        };
      }
      if (phase === "entering") {
        return {
          opacity: 0,
          ...(st.reduced ? {} : { transform: tf({ y: resolveSelectionToolbarTravel(pl, "enter"), scale: SELECTION_TOOLBAR_ENTER_SCALE }) }),
          transitionProperty: st.reduced ? "opacity" : "opacity, transform",
          transitionDuration: st.enterMs,
          transitionTimingFunction: enterTiming,
        };
      }
      return {
        opacity: 1,
        ...(st.reduced ? {} : { transform: tf({ y: 0, scale: 1 }) }),
        transitionProperty: st.reduced ? "opacity" : "opacity, transform",
        transitionDuration: st.enterMs,
        transitionTimingFunction: enterTiming,
      };
    },
    /** Inner actions row swap motion (exit 75ms instant curve, enter snappy spring from scale 0.97). */
    actionsRowMotionStyle(phase: "hidden" | "entering" | "shown" | "exiting"): ViewStyle {
      if (phase === "hidden") return { opacity: 0 };
      const st = resolveSelectionMotion(state());
      const tf = (s: number) => `scale(${s})`;
      if (st.instant) return { opacity: phase === "exiting" ? 0 : 1, transitionProperty: "opacity", transitionDuration: 0, transitionTimingFunction: "linear" };
      if (phase === "exiting") {
        return {
          opacity: 0,
          ...(st.reduced ? {} : { transform: tf(SELECTION_TOOLBAR_ACTIONS_SCALE) }),
          transitionProperty: st.reduced ? "opacity" : "opacity, transform",
          transitionDuration: st.innerExitMs,
          transitionTimingFunction: TONE_EASINGS.out!.css,
        };
      }
      if (phase === "entering") {
        return {
          opacity: 0,
          ...(st.reduced ? {} : { transform: tf(SELECTION_TOOLBAR_ACTIONS_SCALE) }),
          transitionProperty: st.reduced ? "opacity" : "opacity, transform",
          transitionDuration: st.enterMs,
          transitionTimingFunction: st.reduced ? TONE_EASINGS.out!.css : toneSpringTimingFunction("snappy"),
        };
      }
      return {
        opacity: 1,
        ...(st.reduced ? {} : { transform: tf(1) }),
        transitionProperty: st.reduced ? "opacity" : "opacity, transform",
        transitionDuration: st.enterMs,
        transitionTimingFunction: st.reduced ? TONE_EASINGS.out!.css : toneSpringTimingFunction("snappy"),
      };
    },
    /** Inner input row swap motion (enter snappy spring from scale 0.96, exit 75ms instant curve). */
    inputRowMotionStyle(phase: "hidden" | "entering" | "shown" | "exiting"): ViewStyle {
      if (phase === "hidden") return { opacity: 0 };
      const st = resolveSelectionMotion(state());
      const tf = (s: number) => `scale(${s})`;
      if (st.instant) return { opacity: phase === "exiting" ? 0 : 1, transitionProperty: "opacity", transitionDuration: 0, transitionTimingFunction: "linear" };
      if (phase === "exiting") {
        return {
          opacity: 0,
          ...(st.reduced ? {} : { transform: tf(SELECTION_TOOLBAR_INPUT_SCALE) }),
          transitionProperty: st.reduced ? "opacity" : "opacity, transform",
          transitionDuration: st.innerExitMs,
          transitionTimingFunction: TONE_EASINGS.out!.css,
        };
      }
      if (phase === "entering") {
        return {
          opacity: 0,
          ...(st.reduced ? {} : { transform: tf(SELECTION_TOOLBAR_INPUT_SCALE) }),
          transitionProperty: st.reduced ? "opacity" : "opacity, transform",
          transitionDuration: st.enterMs,
          transitionTimingFunction: st.reduced ? TONE_EASINGS.out!.css : toneSpringTimingFunction("snappy"),
        };
      }
      return {
        opacity: 1,
        ...(st.reduced ? {} : { transform: tf(1) }),
        transitionProperty: st.reduced ? "opacity" : "opacity, transform",
        transitionDuration: st.enterMs,
        transitionTimingFunction: st.reduced ? TONE_EASINGS.out!.css : toneSpringTimingFunction("snappy"),
      };
    },
    /** Overlay wrapping view: sits at the overlay's frame, z popover; host the capsule inside. */
    get overlayChildStyle(): ViewStyle {
      return { zIndex: toneNum("tone-z-popover") };
    },
    /** Safe area helper for future overlay margins (kept exported for docs/tests). */
    get safeAreaBottom(): number {
      const insets = safeArea() as { bottom?: number } | null | undefined;
      return typeof insets?.bottom === "number" ? insets.bottom : 0;
    },
    /** Whether the locale is RTL (arrow glyph mirrors through ToneIcon's flip wrapper when used). */
    get rtl(): boolean {
      return resolveTransitionPanelDirection(locale()) === "rtl";
    },
  };
}

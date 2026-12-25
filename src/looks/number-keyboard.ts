/**
 * Number keyboard look: Tone's custom mobile numeric keypad (`ToneNumberKeyboard`)
 * — a bottom sheet or inline 3-column pad (default) with an optional right-hand
 * Delete + Confirm column (sidebar), long-press delete, key shuffling for PIN
 * entry and optional title/close header.
 *
 * Root: `tone-bg-subtle` panel with a 1pt `tone-border` top hairline (inline:
 * 1pt border on all sides, 22pt continuous corners and 8pt padding all round;
 * docked: 8pt top, bottom `max(10, safe-bottom)` and start/end `max(8, safe-*)`
 * padding), 0.45 opacity and no pointer events while disabled. Keys are 48pt
 * tall, 6pt gap, 10pt corners (inline: concentric radius), `tone-bg-surface`,
 * 1pt-xs shadow, 19pt/500 tabular numerals in `tone-ink`, active fill
 * `tone-bg-active` at 0.98 scale and the double focus ring. The default pad's
 * bottom-left cell is the extra key (transparent, no shadow, hover fill), the
 * Hide-keyboard chevron key when no extra key but `onClose`, or an empty
 * spacer. Sidebar mode places Delete (surface key, secondary glyph) and a
 * primary bevel Confirm CTA (`tone-primary`, caption 14pt/500 on-primary,
 * flex-fill, 0.45 opacity when disabled) in the right column. Header: 13pt/500
 * muted title and a 28×36 close button with hover fill and ink chevron.
 */
import { safeArea, type TextStyle, type ViewStyle } from "nsh";
import {
  focusRing,
  pressTransition,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { isChineseLocale } from "./mobile-search-bar";

export type ToneNumberKeyboardMode = "default" | "sidebar";
export type NumberKeyboardBottomLeft = "extra" | "close" | "spacer";

/** Base digit order of the keypad (1–9 then 0). */
export const NUMBER_KEYBOARD_BASE_DIGITS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "0",
] as const;

/** Long-press delay before Delete starts repeating (ms). */
export const NUMBER_KEYBOARD_HOLD_MS = 420;
/** Delete repeat interval while held (ms). */
export const NUMBER_KEYBOARD_REPEAT_MS = 75;
/** Height of a key in points. */
export const NUMBER_KEYBOARD_KEY_HEIGHT = 48;
/** Gap between keys/rows/columns in points. */
export const NUMBER_KEYBOARD_GAP = 6;

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Fisher–Yates shuffle of the ten digits; pass a deterministic RNG for tests. */
export function shuffleNumberKeyboardDigits(random: () => number = Math.random): string[] {
  const digits = [...NUMBER_KEYBOARD_BASE_DIGITS];
  for (let i = digits.length - 1; i > 0; i -= 1) {
    const raw = random();
    const roll = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), 0.999999999) : 0;
    const j = Math.floor(roll * (i + 1));
    const tmp = digits[i]!;
    digits[i] = digits[j]!;
    digits[j] = tmp;
  }
  return digits;
}

/** Digits to show: a fresh shuffled permutation when `shuffle` is set, else base order. */
export function resolveNumberKeyboardDigits(
  shuffle: boolean,
  random?: () => number,
): string[] {
  return shuffle ? shuffleNumberKeyboardDigits(random) : [...NUMBER_KEYBOARD_BASE_DIGITS];
}

/** Close button label: "Hide keyboard" / "收起键盘". */
export function resolveNumberKeyboardCloseLabel(locale?: string): string {
  return isChineseLocale(locale) ? "收起键盘" : "Hide keyboard";
}

/** Delete key label: "Delete" / "删除". */
export function resolveNumberKeyboardDeleteLabel(locale?: string): string {
  return isChineseLocale(locale) ? "删除" : "Delete";
}

/** Group label default: the optional title, else "Number keyboard" / "数字键盘". */
export function resolveNumberKeyboardGroupLabel(locale?: string, title?: string): string {
  return title ?? (isChineseLocale(locale) ? "数字键盘" : "Number keyboard");
}

/** Confirm CTA label: explicit label or "Done" / "完成". */
export function resolveNumberKeyboardConfirmLabel(
  locale?: string,
  confirmLabel?: string,
): string {
  return confirmLabel ?? (isChineseLocale(locale) ? "完成" : "Done");
}

/** Whether the header row (title and/or dismiss chevron) is shown. */
export function shouldShowNumberKeyboardHeader(
  title: string | undefined,
  hasClose: boolean,
): boolean {
  return Boolean(title) || hasClose;
}

/** Default-mode bottom-left cell: extra key when truthy, else a close key, else a spacer. */
export function resolveNumberKeyboardBottomLeft(
  extraKey: string | null | undefined,
  hasClose: boolean,
): NumberKeyboardBottomLeft {
  if (extraKey) return "extra";
  return hasClose ? "close" : "spacer";
}

/** Sidebar grid column widths: 4 equal columns with 6pt gaps; the left spans 3. */
export function resolveNumberKeyboardSidebarWidths(contentWidth: number): {
  left: number;
  right: number;
} {
  if (!Number.isFinite(contentWidth) || contentWidth <= 0) return { left: 0, right: 0 };
  const right = Math.max(0, (contentWidth - NUMBER_KEYBOARD_GAP * 3) / 4);
  const left = Math.max(0, contentWidth - NUMBER_KEYBOARD_GAP - right);
  return { left, right };
}

export interface NumberKeyboardLookOptions {
  mode?: Live<ToneNumberKeyboardMode | undefined>;
  inline?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  confirmDisabled?: Live<boolean | undefined>;
  /** Extra root style. */
  style?: Live<ViewStyle | undefined>;
}

export function numberKeyboardLook(options: NumberKeyboardLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const mode = (): ToneNumberKeyboardMode => read(options.mode) ?? "default";
  const inline = () => !!read(options.inline);
  const disabled = () => !!read(options.disabled);
  const confirmDisabled = () => !!read(options.confirmDisabled);

  const keyRadius = () => (inline() ? m().radiusConcentric : m().radii.md);

  const keyBaseStyle = (): ViewStyle => ({
    height: NUMBER_KEYBOARD_KEY_HEIGHT,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: keyRadius(),
    borderCurve: "continuous",
    backgroundColor: toneColor("tone-bg-surface"),
    ...pressTransition(axis),
  });
  const keyStyle = (): ViewStyle => ({
    ...keyBaseStyle(),
    boxShadow: toneFinishes().elevation.shadowXs,
  });
  const flatKeyStyle = (): ViewStyle => ({
    ...keyBaseStyle(),
    backgroundColor: "transparent",
  });

  return {
    get mode(): ToneNumberKeyboardMode {
      return mode();
    },
    get inline(): boolean {
      return inline();
    },
    /** Panel root: subtle fill, top hairline (inline: all-round border and corners), safe padding. */
    get rootStyle(): ViewStyle {
      const isInline = inline();
      const insets = safeArea() as
        | { left?: number; right?: number; bottom?: number }
        | null
        | undefined;
      const padStart = Math.max(8, insets?.left ?? 0);
      const padEnd = Math.max(8, insets?.right ?? 0);
      const padBottom = isInline ? 8 : Math.max(10, insets?.bottom ?? 0);
      const isDisabled = disabled();
      return {
        width: "100%",
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingTop: 8,
        paddingBottom: padBottom,
        paddingStart: isInline ? 8 : padStart,
        paddingEnd: isInline ? 8 : padEnd,
        ...(isInline
          ? {
              borderWidth: 1,
              borderColor: toneColor("tone-border"),
              borderRadius: m().radii.xl,
              borderCurve: "continuous",
            }
          : {
              borderTopWidth: 1,
              borderTopColor: toneColor("tone-border"),
            }),
        ...(isDisabled ? { opacity: 0.45, pointerEvents: "none" as const } : {}),
        ...transitionStyle(axis, "opacity"),
        ...(read(options.style) ?? {}),
      } as ViewStyle;
    },
    /** Bottom-anchored overlay layer for docked (non-inline) keyboards. */
    get overlayStyle(): ViewStyle {
      return {
        left: 0,
        right: 0,
        bottom: 0,
        boxShadow: toneFinishes().elevation.shadowPopover,
      } as ViewStyle;
    },
    get headerStyle(): ViewStyle {
      return {
        marginBottom: 6,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 6,
        paddingBottom: 4,
      };
    },
    get titleStyle(): TextStyle {
      const fontSize = m().text.sm;
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: round(fontSize * 1.5),
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
      };
    },
    get closeButtonStyle(): ViewStyle {
      return {
        width: 36,
        height: 28,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.sm,
        ...transitionStyle(axis, "background-color"),
      };
    },
    get closeButtonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get closeButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    closeIconTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-secondary");
    },
    /** Outer grid: column for the default pad, row for sidebar mode. */
    get gridStyle(): ViewStyle {
      return mode() === "sidebar"
        ? { flexDirection: "row", gap: NUMBER_KEYBOARD_GAP }
        : { flexDirection: "column", gap: NUMBER_KEYBOARD_GAP };
    },
    get rowStyle(): ViewStyle {
      return { flexDirection: "row", gap: NUMBER_KEYBOARD_GAP };
    },
    get columnStyle(): ViewStyle {
      return { flexDirection: "column", gap: NUMBER_KEYBOARD_GAP };
    },
    /** Sidebar left column (3 of 4 columns): measured width when known, else 3:1 flex. */
    sidebarLeftStyle(contentWidth: number): ViewStyle {
      const widths = resolveNumberKeyboardSidebarWidths(contentWidth);
      return {
        flexDirection: "column",
        gap: NUMBER_KEYBOARD_GAP,
        ...(widths.left > 0
          ? { width: widths.left, flexGrow: 0, flexShrink: 0 }
          : { flexGrow: 3, flexShrink: 1, flexBasis: 0 }),
      };
    },
    /** Sidebar right column (1 of 4 columns). */
    sidebarRightStyle(contentWidth: number): ViewStyle {
      const widths = resolveNumberKeyboardSidebarWidths(contentWidth);
      return {
        flexDirection: "column",
        gap: NUMBER_KEYBOARD_GAP,
        ...(widths.right > 0
          ? { width: widths.right, flexGrow: 0, flexShrink: 0 }
          : { flexGrow: 1, flexShrink: 1, flexBasis: 0 }),
      };
    },
    /** Regular digit key: surface fill, xs shadow, 48pt tall. */
    get keyStyle(): ViewStyle {
      return keyStyle();
    },
    /**
     * Digit key spanning multiple columns (2 in the sidebar bottom row).
     * With a measured sidebar content width the span takes exactly the grid
     * width (`span` columns plus `span - 1` gaps); otherwise it grows by span.
     */
    keySpanStyle(span: number, contentWidth = 0): ViewStyle {
      if (span > 1) {
        const widths = resolveNumberKeyboardSidebarWidths(contentWidth);
        if (widths.right > 0) {
          return {
            ...keyStyle(),
            flexGrow: 0,
            flexShrink: 0,
            flexBasis: widths.right * span + NUMBER_KEYBOARD_GAP * (span - 1),
          };
        }
      }
      return { ...keyStyle(), flexGrow: span };
    },
    /** Default-mode extra key: transparent, no shadow, hover fill. */
    get extraKeyStyle(): ViewStyle {
      return flatKeyStyle();
    },
    /** Default-mode backspace key: transparent, no shadow, secondary glyph. */
    get deleteKeyStyle(): ViewStyle {
      return flatKeyStyle();
    },
    /** Sidebar backspace key: fixed 48pt surface key at the top of the right column. */
    get sidebarDeleteKeyStyle(): ViewStyle {
      return {
        ...keyStyle(),
        flexGrow: 0,
        flexBasis: "auto",
      };
    },
    /** Hover fill for the transparent extra/hide/delete keys. */
    get flatKeyHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get keyActiveStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-active"), scale: 0.98 };
    },
    get keyFocusVisibleStyle(): ViewStyle {
      return { boxShadow: `${toneFinishes().elevation.shadowXs}, ${focusRing()}` };
    },
    get flatKeyFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Default-mode spacer cell width holder (invisible). */
    get spacerStyle(): ViewStyle {
      return {
        height: NUMBER_KEYBOARD_KEY_HEIGHT,
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
      };
    },
    get keyTextStyle(): TextStyle {
      const fontSize = m().text.xl;
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: round(fontSize * 1.5),
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
        textAlign: "center",
      };
    },
    /** Secondary tint for backspace/hide glyphs. */
    get deleteIconTint(): string {
      return toneColor("tone-ink-secondary");
    },
    /** Sidebar Confirm CTA: primary fill, bevel primary, flex-fill. */
    get confirmKeyStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 8,
        borderWidth: 1,
        borderColor: "transparent",
        borderRadius: keyRadius(),
        borderCurve: "continuous",
        backgroundColor: toneColor("tone-primary"),
        boxShadow: toneFinishes().elevation.bevelPrimary,
        ...(confirmDisabled() ? { opacity: 0.45 } : {}),
        ...pressTransition(axis),
      };
    },
    get confirmHoverStyle(): ViewStyle | undefined {
      if (confirmDisabled()) return undefined;
      return { backgroundColor: toneColor("tone-primary-hover") };
    },
    get confirmActiveStyle(): ViewStyle | undefined {
      if (confirmDisabled()) return undefined;
      return {
        backgroundColor: toneColor("tone-primary-active"),
        boxShadow: toneFinishes().elevation.bevelPressed,
        scale: 0.98,
      };
    },
    get confirmFocusVisibleStyle(): ViewStyle {
      return { boxShadow: `${toneFinishes().elevation.bevelPrimary}, ${focusRing()}` };
    },
    get confirmTextStyle(): TextStyle {
      const fontSize = m().text.caption;
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: round(fontSize * 1.5),
        color: toneColor("tone-ink-on-primary"),
        textAlign: "center",
      };
    },
  };
}

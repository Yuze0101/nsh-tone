/**
 * Split button look: attaches a main `ToneButton` and an icon-only chevron
 * `ToneButton` into one segmented control. The main half squares its right
 * corners and the trigger squares its left corners, overlapping the shared
 * 1pt seam; the chevron turns 180° (160ms, instant under reduced motion)
 * while the menu is open. Everything else (surface, hover, press, focus,
 * 45% disabled, sizes, halo) comes from `buttonLook`.
 */
import type { ViewStyle } from "nsh";
import { read, transitionStyle, useLookAxis, type Live } from "./common";
import type { ToneButtonSize } from "./button";

/** Label-button sizes for a split button (the trigger mirrors them with icon sizes). */
export type ToneSplitButtonSize = "xs" | "sm" | "md" | "lg";

export interface SplitButtonLookOptions {
  /** Menu currently open (turns the chevron). */
  open?: Live<boolean>;
  /** Stretch the main half to fill the row. */
  fullWidth?: boolean;
  /** More root style, over the look's. */
  style?: Live<ViewStyle | undefined>;
}

/** Maps a label size to the matching square icon-button size. */
export function splitButtonIconSize(size: ToneSplitButtonSize): ToneButtonSize {
  return size === "xs" ? "icon-xs" : size === "sm" ? "icon-sm" : size === "lg" ? "icon-lg" : "icon";
}

export function splitButtonLook(options: SplitButtonLookOptions = {}) {
  const axis = useLookAxis();
  return {
    /** Root row: the two halves sit flush with their shared seam overlapped. */
    get style(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: options.fullWidth ? "stretch" : "flex-start",
        ...read(options.style),
      } as ViewStyle;
    },
    /** Main half: square the right corners, grow when fullWidth. */
    get actionStyle(): ViewStyle {
      return {
        borderTopRightRadius: 0,
        borderBottomRightRadius: 0,
        ...(options.fullWidth ? { flexGrow: 1 } : {}),
      } as ViewStyle;
    },
    /** Trigger half: square the left corners and pull 1pt over the seam. */
    get triggerStyle(): ViewStyle {
      return {
        borderTopLeftRadius: 0,
        borderBottomLeftRadius: 0,
        marginLeft: -1,
      } as ViewStyle;
    },
    /** Chevron: rotates while open. */
    get chevronStyle(): ViewStyle {
      return {
        transform: read(options.open) ? "rotate(180deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", { durationMs: 160 }),
      } as ViewStyle;
    },
  };
}

/**
 * Collapsible look: Tone's disclosure trigger row, panel padding, chevron
 * and the plain/bordered root.
 *
 * Follows Tone's collapsible: a full-width trigger row (py row-py, 10pt
 * corners, 14pt/500 ink label, px 10 plain / 14 bordered, touch min-height
 * 44pt) with an optional 14pt chevron that turns 180° on open, a hover
 * `tone-bg-hover` / pressed `tone-bg-active` fill, double-ring focus and 45%
 * disabled opacity; the panel has 4pt top / 10pt bottom padding and the same
 * horizontal inset. `bordered` wraps the root in 1px `tone-border`, 16pt
 * corners and `tone-bg-surface`.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, read, TOUCH_TARGET, toneColor, transitionStyle, useLookAxis, type Live } from "./common";

export type CollapsibleVariant = "plain" | "bordered";
export type CollapsibleChevronSide = "start" | "end";

export interface CollapsibleLookOptions {
  disabled?: Live<boolean | undefined>;
  variant?: Live<CollapsibleVariant | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function collapsibleLook(options: CollapsibleLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const variant = () => read(options.variant) ?? "plain";
  const disabled = () => !!read(options.disabled);
  const inset = () => (variant() === "bordered" ? 14 : 10);

  return {
    get rootStyle(): ViewStyle {
      const base: ViewStyle = { ...(read(options.style) ?? {}) };
      if (variant() === "bordered") {
        return {
          borderRadius: m.radii.lg,
          borderWidth: 1,
          borderColor: toneColor("tone-border"),
          backgroundColor: toneColor("tone-bg-surface"),
          ...base,
        };
      }
      return base;
    },
    get triggerStyle(): ViewStyle {
      return {
        width: "100%",
        minHeight: axis.pointer ? undefined : TOUCH_TARGET,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingVertical: m.rowPy,
        paddingHorizontal: inset(),
        borderWidth: 0,
        borderRadius: m.radii.md,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color"),
      };
    },
    get triggerHoverStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get triggerActiveStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { backgroundColor: toneColor("tone-bg-active") };
    },
    get triggerFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get triggerDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get labelStyle(): TextStyle {
      return {
        fontSize: m.text.caption,
        fontWeight: 500,
        color: toneColor("tone-ink"),
      };
    },
    get triggerBodyStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    get contentStyle(): ViewStyle {
      return {
        paddingTop: 4,
        paddingBottom: 10,
        paddingHorizontal: inset(),
      };
    },
  };
}

/** Chevron container: 14pt box that rotates 180° when `open`. */
export function collapsibleChevronStyle(open: Live<boolean>): ViewStyle {
  const axis = useLookAxis();
  return {
    width: 14,
    height: 14,
    alignItems: "center",
    justifyContent: "center",
    transform: read(open) ? "rotate(180deg)" : "rotate(0deg)",
    ...transitionStyle(axis, "transform", { durationMs: 200 }),
  };
}

/**
 * Disclosure looks: accordion / collapsible trigger rows, panel padding and
 * the turning chevron container (Tone list row recipe).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, hitSlopFor, read, toneColor, transitionStyle, useLookAxis, type Live } from "./common";

export interface DisclosureTriggerOptions {
  disabled?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function disclosureTriggerLook(options: DisclosureTriggerOptions = {}) {
  const axis = useLookAxis();
  const disabled = () => !!read(options.disabled);
  const height = () => {
    const m = axis.metrics();
    return Math.max(axis.pointer ? 36 : 44, m.rowPy * 2 + m.text.base + 6);
  };
  return {
    get class(): string {
      return "group";
    },
    get style(): ViewStyle {
      const m = axis.metrics();
      return {
        minHeight: height(),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: m.gapInline + 2,
        paddingHorizontal: 8,
        paddingVertical: m.rowPy,
        borderRadius: m.radii.sm,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color"),
        ...read(options.style),
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get activeStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { backgroundColor: toneColor("tone-bg-active") };
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get hitSlop(): number | undefined {
      return hitSlopFor(height(), axis);
    },
  };
}

export function disclosureLabelStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.sm,
    fontWeight: 500,
    color: toneColor("tone-ink"),
    flexGrow: 1,
  };
}

export function disclosurePanelStyle(): ViewStyle {
  const axis = useLookAxis();
  return {
    paddingHorizontal: 8,
    paddingTop: 4,
    paddingBottom: 12,
    gap: 6,
  };
}

/** Chevron container: rotates 180° when `open` (container holds the icon). */
export function disclosureChevronStyle(open: Live<boolean>): ViewStyle {
  const axis = useLookAxis();
  return {
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    transform: read(open) ? "rotate(180deg)" : "rotate(0deg)",
    ...transitionStyle(axis, "transform", { durationMs: 200 }),
  };
}

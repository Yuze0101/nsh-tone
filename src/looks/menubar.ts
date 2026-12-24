/**
 * Menubar look: Tone's desktop application menubar bar and title triggers.
 *
 * Follows Tone's menubar: a transparent horizontal strip (2pt vertical
 * padding, 2pt gaps) of 32pt-tall title triggers — `radii.md` 10pt corners,
 * 12pt horizontal padding, 13pt/500 ink-secondary labels that turn ink on a
 * selected/open trigger (`tone-bg-selected`); hover `tone-bg-hover`, pressed
 * `tone-bg-active`, disabled 45% opacity. The dropdown popups reuse the
 * context-menu paper look (`contextMenuLook`).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, TOUCH_TARGET, toneColor, transitionStyle, useLookAxis } from "./common";

export function menubarLook() {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    get barStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
        paddingVertical: 2,
        maxWidth: "100%",
      };
    },
    get triggerStyle(): ViewStyle {
      return {
        height: axis.pointer ? m.controlHSm : TOUCH_TARGET,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 12,
        borderRadius: m.radii.md,
        borderCurve: "continuous",
        ...transitionStyle(axis, "background-color"),
      };
    },
    get triggerHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get triggerActiveStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-active") };
    },
    get triggerSelectedStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-selected") };
    },
    get triggerFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get triggerDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get triggerClass(): string {
      return "group";
    },
    get labelClass(): string {
      return "text-tone-ink-secondary group-selected:text-tone-ink";
    },
    get labelStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        numberOfLines: 1,
      };
    },
  };
}

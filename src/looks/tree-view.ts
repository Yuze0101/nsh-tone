/**
 * Tree view look: Tone's org / file tree rows.
 *
 * Follows Tone's `ToneTreeView`: rows are 10pt rounded pills with `row-py`
 * 6pt vertical padding, right padding 10pt and 8pt + 14pt-per-level start
 * padding; the selected row uses the vertical-nav active surface
 * (`tone-bg-selected`, `tone-ink`, 500) while other rows are
 * `tone-ink-secondary`; hover `tone-bg-hover`, pressed `tone-bg-active`,
 * focus `focusRing()`, disabled 45%. Branch chevrons are 12pt
 * `tone-ink-faint` and turn 90° when open; leaves reserve a 12pt spacer.
 * File trees use the mono font; nested groups carry a 1pt
 * `tone-border-subtle` guide line.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, toneColor, transitionStyle, useLookAxis } from "./common";

const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export type TreeViewVariant = "default" | "files";

export interface TreeViewLookOptions {
  variant?: TreeViewVariant;
}

export function treeViewLook(options: TreeViewLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const files = options.variant === "files";

  return {
    get rootStyle(): ViewStyle {
      return { flexDirection: "column", gap: 2, width: "100%" };
    },
    scrollStyle(maxHeight: number): ViewStyle {
      return { maxHeight };
    },
    rowStyle(depth: number, selected: boolean): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingVertical: 6,
        paddingLeft: depth * 14 + 8,
        paddingRight: 10,
        borderRadius: m.radii.md,
        backgroundColor: selected ? toneColor("tone-bg-selected") : "transparent",
        ...transitionStyle(axis, "background-color"),
      };
    },
    rowHoverStyle(selected: boolean): ViewStyle | undefined {
      if (selected) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get rowActiveStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-active") };
    },
    get rowFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get rowDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get rowClass(): string {
      return "group";
    },
    get innerStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    chevronStyle(open: boolean): ViewStyle {
      return {
        width: 12,
        height: 12,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        transform: open ? "rotate(90deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", { durationMs: 200 }),
      };
    },
    get leafSpacerStyle(): ViewStyle {
      return { width: 12, height: 12, flexShrink: 0 };
    },
    get iconWrapStyle(): ViewStyle {
      return { alignItems: "center", justifyContent: "center", flexShrink: 0 };
    },
    labelStyle(selected: boolean): TextStyle {
      return {
        fontSize: m.text.caption,
        fontWeight: selected ? 500 : 400,
        color: toneColor(selected ? "tone-ink" : "tone-ink-secondary"),
        flexShrink: 1,
        numberOfLines: 1,
        ...(files ? { fontFamily: MONO_FONT } : {}),
      };
    },
    get badgeStyle(): ViewStyle {
      return { flexShrink: 0, paddingHorizontal: 6, paddingVertical: 0 };
    },
    get groupStyle(): ViewStyle {
      return { position: "relative", flexDirection: "column", width: "100%" };
    },
    groupLineStyle(depth: number): ViewStyle {
      return {
        position: "absolute",
        left: depth * 14 + 13,
        top: 2,
        bottom: 6,
        width: 1,
        backgroundColor: toneColor("tone-border-subtle"),
        pointerEvents: "none",
      };
    },
  };
}

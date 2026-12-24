/**
 * Context menu look: Tone's cursor-anchored floating menu surface.
 *
 * Follows Tone's context menu popup: a paper card with the hairline edge,
 * 16pt `radii.lg` corners, 6pt padding and a 192pt minimum width, holding a
 * height-capped body scroll area (Tone's `max-h-[min(360px,…)]`). The phone
 * sheet presentation reuses `menuSheetLook` instead.
 */
import type { ViewStyle } from "nsh";
import { read, toneColor, toneFinishes, useLookAxis, type Live } from "./common";

export interface ContextMenuLookOptions {
  /** Extra popup style over the look. */
  style?: Live<ViewStyle | undefined>;
}

export function contextMenuLook(options: ContextMenuLookOptions = {}): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    backgroundColor: toneColor("tone-bg-popover"),
    borderColor: toneColor("tone-border"),
    borderWidth: 1,
    borderRadius: m.radii.lg,
    borderCurve: "continuous",
    padding: 6,
    gap: 2,
    minWidth: 192,
    boxShadow: toneFinishes().elevation.shadowPopover,
    ...(read(options.style) ?? {}),
  };
}

export function contextMenuBodyStyle(maxHeight?: number): ViewStyle {
  return {
    flexShrink: 1,
    minHeight: 0,
    maxHeight: maxHeight ?? 360,
  };
}

export function contextMenuContentStyle(): ViewStyle {
  return { gap: 1 };
}

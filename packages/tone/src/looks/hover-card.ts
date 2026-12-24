/**
 * Hover card look: Tone's floating preview surface for `ToneHoverCard`.
 *
 * Follows Tone's hover card: a larger floating paper card (256pt wide by
 * default, 16pt corners, 16pt padding) with the popover hairline and matte
 * shadow, holding a height-capped body scroll area. Solid-first like every
 * Tone overlay; the card keeps no focus and the trigger keeps its own role.
 */
import type { ViewStyle } from "nsh";
import { read, toneColor, toneFinishes, useLookAxis, type Live } from "./common";

export interface HoverCardLookOptions {
  /** Card width in points (default 256, Tone's `w-64`). */
  width?: number;
  /** Body scroll height cap in points (default 360). */
  maxHeight?: number;
  /** Extra card style over the look. */
  style?: Live<ViewStyle | undefined>;
}

export function hoverCardLook(options: HoverCardLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    get cardStyle(): ViewStyle {
      return {
        backgroundColor: toneColor("tone-bg-popover"),
        borderColor: toneColor("tone-border"),
        borderWidth: 1,
        borderRadius: m.radii.lg,
        borderCurve: "continuous",
        padding: 16,
        gap: 8,
        width: options.width ?? 256,
        boxShadow: toneFinishes().elevation.shadowPopover,
        ...(read(options.style) ?? {}),
      };
    },
    get bodyStyle(): ViewStyle {
      return {
        flexShrink: 1,
        minHeight: 0,
        maxHeight: options.maxHeight ?? 360,
      };
    },
    get bodyContentStyle(): ViewStyle {
      return { gap: 8 };
    },
  };
}

/**
 * Drawer look: Tone's bottom drawer panel on `nsh/base` `Sheet`.
 *
 * Reuses `sheetPanelStyle("bottom")` (popover paper, hairline border, 16pt
 * top corners, matte popover shadow) with a tighter top padding around the
 * grabber, an 88% default height cap so the scrim stays visible, an optional
 * 36pt neutral icon tile beside the header copy, and a fixed trailing footer
 * row. Every color comes from theme tokens.
 */
import type { ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";
import { sheetPanelStyle } from "./overlay";

export type ToneDrawerMaxHeight = number | `${number}%`;

export interface DrawerLookOptions {
  /** Panel height cap (default `"88%"`). */
  maxHeight?: Live<ToneDrawerMaxHeight | undefined>;
  /** Whether the header shows an icon tile. */
  icon?: Live<boolean | undefined>;
  /** Extra panel style. */
  style?: Live<ViewStyle | undefined>;
}

export function drawerLook(options: DrawerLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const hasIcon = () => !!read(options.icon);

  return {
    /** Bottom panel: sheet paper + tighter top padding + height cap. */
    get panelStyle(): ViewStyle {
      return {
        ...sheetPanelStyle("bottom"),
        paddingTop: 8,
        ...(read(options.maxHeight) !== undefined ? { maxHeight: read(options.maxHeight) } : { maxHeight: "88%" as const }),
        ...(read(options.style) ?? {}),
      };
    },
    /** Content column between the base grabber and footer. */
    get contentStyle(): ViewStyle {
      return { gap: 12, flexShrink: 1, minHeight: 0 };
    },
    /** Header row: optional icon tile + copy column + close button. */
    get headerStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "flex-start", gap: 12 };
    },
    /** Neutral 36pt square header icon tile. */
    get iconTileStyle(): ViewStyle {
      return {
        width: 36,
        height: 36,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
      };
    },
    /** Icon tint inside the tile. */
    get iconTint(): string {
      return toneColor("tone-ink-muted");
    },
    /** Title/description copy column. */
    get copyStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, gap: 4, paddingTop: hasIcon() ? 1 : 0 };
    },
    /** Non-scrolling body column and scroll viewport shrink style. */
    get bodyStyle(): ViewStyle {
      return { gap: 12, flexShrink: 1 };
    },
    get bodyScrollStyle(): ViewStyle {
      return { flexShrink: 1, minHeight: 0 };
    },
    /** Scrolling content gap. */
    get bodyContentStyle(): ViewStyle {
      return { gap: 12 };
    },
    /** Fixed footer row: trailing actions, 8pt gap, never shrinks. */
    get footerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        flexWrap: "wrap",
        gap: 8,
        flexShrink: 0,
      };
    },
  };
}

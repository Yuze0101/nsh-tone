/**
 * Confirm-dialog look: Tone's alertdialog card header (optional icon tile +
 * title/description column) and footer action row. Card paper and backdrop
 * reuse `dialogCard` / `dialogTextStyle` / `dialogTitleStyle` / `backdropStyle`
 * from the overlay look; every color comes from theme tokens.
 */
import type { ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";

export interface ConfirmDialogLookOptions {
  /** Destructive confirmation: danger icon tile and destructive confirm action. */
  destructive?: Live<boolean | undefined>;
  /** Whether a leading icon tile is shown. */
  icon?: Live<boolean | undefined>;
}

export function confirmDialogLook(options: ConfirmDialogLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const destructive = () => !!read(options.destructive);
  const icon = () => !!read(options.icon);

  return {
    /** Header row: icon tile (optional) plus title/description column. */
    get headerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
      };
    },
    /** 36×36 rounded icon tile; danger soft on destructive, subtle otherwise. */
    get iconTileStyle(): ViewStyle {
      const danger = destructive();
      return {
        width: 36,
        height: 36,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor(danger ? "tone-danger-border" : "tone-border"),
        backgroundColor: toneColor(danger ? "tone-danger-soft" : "tone-bg-subtle"),
      };
    },
    /** Icon tint inside the tile. */
    get iconTint(): string {
      return toneColor(destructive() ? "tone-danger-ink" : "tone-ink-muted");
    },
    /** Copy column beside the icon tile. */
    get copyStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, gap: 6, paddingTop: icon() ? 1 : 0 };
    },
    /** Footer row: Cancel then Confirm, trailing aligned. */
    get footerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        flexWrap: "wrap",
        gap: 8,
      };
    },
    /** Optional body details column. */
    get bodyStyle(): ViewStyle {
      return { gap: 6 };
    },
  };
}
